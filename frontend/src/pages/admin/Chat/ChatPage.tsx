import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatList from '../../../components/chat/ChatList';
import ChatModal from '../../../components/chat/ChatModal';
import LogoutButton from '../../../components/common/LogoutButton';
import { initializeSocket } from '../../../services/socket';

const AuthorityChatPage = () => {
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
      <div className="w-[90vw] mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-4 text-gray-600 hover:text-blue-600 transition"
            >
              ← Back
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Chat Requests</h1>
          </div>
          <LogoutButton redirectPath="/admin/login" />
        </div>

        <ChatList key={refreshKey} onSelectChat={handleSelectChat} />

        <ChatModal
          chatId={selectedChatId}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onRefresh={handleRefresh}
        />
      </div>
    </div>
  );
};

export default AuthorityChatPage;

