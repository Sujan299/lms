import React, { useEffect, useState } from 'react';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import SearchBar from '../common/SearchBar';
import Pagination from '../common/Pagination';
import FilterDropdown from '../common/FilterDropdown';
import type { Chat, PaginationMeta } from '../../utils/types';

interface ChatListProps {
  onSelectChat: (chatId: string) => void;
}

const ChatList: React.FC<ChatListProps> = ({ onSelectChat }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const userType = localStorage.getItem('user_type');

  const fetchChats = async (page: number = 1, status: string = 'all', search: string = '') => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      
      if (status !== 'all') {
        params.append('status', status);
      }
      
      if (search) {
        params.append('search', search);
      }

      const res = await api.get(`/chat?${params.toString()}`);
      
      if (res.data.success) {
        setChats(res.data.chats || []);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to fetch chats');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchChats(currentPage, filterStatus, searchTerm);
  }, [currentPage, filterStatus, searchTerm]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'accepted': return 'bg-green-100 text-green-700';
      case 'declined': return 'bg-red-100 text-red-700';
      case 'closed': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'declined', label: 'Declined' },
    { value: 'closed', label: 'Closed' },
  ];

  console.log('Chats fetched:', chats);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <ChatBubbleLeftRightIcon className="w-6 h-6 text-purple-500" />
        <h2 className="text-2xl font-bold text-gray-800">Chats</h2>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="flex-1">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search chats..."
            className="w-full"
          />
        </div>
        <FilterDropdown
          value={filterStatus}
          onChange={(value) => {
            setFilterStatus(value);
            setCurrentPage(1);
          }}
          options={statusOptions}
          className="w-full sm:w-auto"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {chats.map((chat) => (
              <div
                key={chat._id}
                onClick={() => chat.status === 'accepted' || chat.status === 'pending' ? onSelectChat(chat._id) : undefined}
                className={`p-4 rounded-lg border cursor-pointer transition ${
                  chat.status === 'accepted' || chat.status === 'pending'
                    ? 'hover:bg-purple-50 hover:border-purple-300 border-gray-200'
                    : 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">
                      {userType === 'student' ? chat.authorityId.name : chat.studentId.name}
                    </p>
                    {chat.leaveId && (
                      <p className="text-sm text-gray-500">
                        Related to leave application
                      </p>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(chat.status)}`}>
                    {chat.status}
                  </span>
                </div>
                {chat.messages.length > 0 && (
                  <p className="text-sm text-gray-600 truncate">
                    {chat.messages[chat.messages.length - 1].message}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(chat.updatedAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {chats.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-500">
              No chats found.
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChatList;

