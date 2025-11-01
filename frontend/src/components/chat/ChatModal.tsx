import React, { useEffect, useState, useRef } from 'react';
import { XMarkIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { toast } from 'react-hot-toast';
import type { Chat, Message } from '../../utils/types';

interface ChatModalProps {
  chatId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

const ChatModal: React.FC<ChatModalProps> = ({ chatId, isOpen, onClose, onRefresh }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socket = getSocket();

  useEffect(() => {
    if (!isOpen || !chatId) return;

    const fetchMessages = async () => {
      try {
        setIsLoading(true);
        const res = await api.get(`/chat/${chatId}/messages`);
        if (res.data.success) {
          setChat(res.data.chat);
          setMessages(res.data.messages || []);
          
          // Join chat room for real-time updates
          socket.emit('join-chat', chatId);
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to load messages');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();

    // Listen for new messages
    const handleNewMessage = (data: any) => {
      if (data.chatId === chatId) {
        setMessages(prev => [...prev, data.message]);
        scrollToBottom();
      }
    };

    socket.on('new-message', handleNewMessage);

    return () => {
      socket.off('new-message', handleNewMessage);
      if (chatId) {
        socket.emit('leave-chat', chatId);
      }
    };
  }, [isOpen, chatId, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;

    try {
      const res = await api.post(`/chat/${chatId}/send`, { message: newMessage.trim() });
      
      if (res.data.success) {
        // Add message to local state
        const messageData = res.data.messageData;
        // setMessages(prev => [...prev, {
        //   ...messageData,
        //   timestamp: new Date()
        // }]);
        
        // Emit socket event
        socket.emit('send-message', {
          chatId,
          message: messageData
        });
        
        setNewMessage('');
        scrollToBottom();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  };

  const handleAccept = async () => {
    if (!chatId) return;
    try {
      const res = await api.post(`/chat/accept/${chatId}`);
      if (res.data.success) {
        toast.success('Chat accepted!');
        if (onRefresh) onRefresh();
        if (chat) {
          setChat({ ...chat, status: 'accepted' });
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to accept chat');
    }
  };

  const handleDecline = async () => {
    if (!chatId) return;
    try {
      const res = await api.post(`/chat/decline/${chatId}`);
      if (res.data.success) {
        toast.success('Chat declined');
        if (onRefresh) onRefresh();
        onClose();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to decline chat');
    }
  };

  const handleCloseChat = async () => {
    if (!chatId) return;
    try {
      const res = await api.post(`/chat/${chatId}/close`);
      if (res.data.success) {
        toast.success('Chat closed');
        if (onRefresh) onRefresh();
        onClose();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to close chat');
    }
  };

  if (!isOpen || !chatId) return null;

  const currentUserType = localStorage.getItem('user_type');
  const isStudent = currentUserType === 'student';
  const isAuthority = currentUserType === 'authority';

  return (
    <div className="fixed inset-0 bg-black/10 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Chat</h3>
            {chat && (
              <p className="text-sm text-gray-500">
                {isStudent ? 'Authority' : 'Student'}: {isStudent ? chat.authorityId.name : chat.studentId.name}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Chat Status Banner */}
        {chat?.status === 'pending' && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mx-4 mt-4 rounded">
            <div className="flex justify-between items-center">
              <p className="text-sm text-yellow-800">
                Chat request is pending. {isAuthority && 'Please accept or decline.'}
              </p>
              {isAuthority && (
                <div className="flex gap-2">
                  <button
                    onClick={handleAccept}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-semibold"
                  >
                    Accept
                  </button>
                  <button
                    onClick={handleDecline}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm font-semibold"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex justify-center items-center h-full text-gray-500">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isCurrentUser = 
                (isStudent && msg.senderType === 'student') ||
                (isAuthority && msg.senderType === 'authority');
              
              return (
                <div
                  key={index}
                  className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                      isCurrentUser
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-gray-800 border border-gray-200'
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1 opacity-80">
                      {msg.senderName}
                    </p>
                    <p className="text-sm">{msg.message}</p>
                    {/* <p className={`text-xs mt-1 ${isCurrentUser ? 'text-blue-100' : 'text-gray-500'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p> */}
                    <p className={`text-xs mt-1 ${isCurrentUser ? 'text-blue-100' : 'text-gray-500'}`}>
  {msg.timestamp && !isNaN(Date.parse(msg.timestamp))
    ? new Date(msg.timestamp).toLocaleTimeString()
    : new Date().toLocaleTimeString()}
</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {chat?.status === 'accepted' ? (
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
              >
                <PaperAirplaneIcon className="w-5 h-5" />
                Send
              </button>
            </div>
          </form>
        ) : chat?.status === 'pending' ? (
          <div className="p-4 border-t border-gray-200 text-center text-gray-500 text-sm">
            Waiting for chat to be accepted...
          </div>
        ) : (
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleCloseChat}
              className="w-full bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
            >
              Close Chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatModal;

