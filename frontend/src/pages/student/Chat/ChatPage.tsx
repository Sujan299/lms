import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../../layout/Navbar';
import Footer from '../../../layout/Footer';
import ChatList from '../../../components/chat/ChatList';
import ChatModal from '../../../components/chat/ChatModal';
import { initializeSocket } from '../../../services/socket';

const ChatPage = () => {
  const navigate = useNavigate();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    initializeSocket();
  }, []);

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedChatId(null);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
      <Navbar />
      <div className="w-[90vw] mx-auto py-8 px-4">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="mb-4 text-gray-600 hover:text-blue-600 transition"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800">My Chats</h1>
        </div>

        <ChatList key={refreshKey} onSelectChat={handleSelectChat} />

        <ChatModal
          chatId={selectedChatId}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onRefresh={handleRefresh}
        />
      </div>
      <Footer />
    </div>
  );
};

export default ChatPage;

