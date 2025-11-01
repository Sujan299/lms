import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, PencilIcon } from '@heroicons/react/24/outline';
import { toast, Toaster } from 'react-hot-toast';
import Navbar from '../../../layout/Navbar';
import Footer from '../../../layout/Footer';
import api from "../../../services/api";
import SearchBar from '../../../components/common/SearchBar';
import Pagination from '../../../components/common/Pagination';
import FilterDropdown from '../../../components/common/FilterDropdown';
import ChatButton from '../../../components/chat/ChatButton';
import ChatModal from '../../../components/chat/ChatModal';
import type { Leave, PaginationMeta } from '../../../utils/types';

const MyLeave = () => {
  const navigate = useNavigate();
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [authorities, setAuthorities] = useState<any[]>([]);

  const fetchLeaves = async (page: number = 1, status: string = 'all', search: string = '') => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        status,
      });
      
      if (search) {
        params.append('search', search);
      }

      const response = await api.get(`/leaves/my-leaves?${params.toString()}`);
      
      if (response.data.success) {
        setLeaves(response.data.leaves);
        setPagination(response.data.pagination);
      } else {
        toast.error("Failed to fetch leaves");
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        toast.error("Failed to fetch leaves");
      }
      console.error("Fetch leaves error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves(currentPage, filterStatus, searchTerm);
  }, [currentPage, filterStatus, searchTerm]);

  useEffect(() => {
    // Fetch authorities for chat requests
    const fetchAuthorities = async () => {
      try {
        const res = await api.get('/authority/all');
        if (res.data.success) {
          setAuthorities(res.data.authorities || []);
        }
      } catch (err) {
        console.error('Failed to fetch authorities');
      }
    };
    fetchAuthorities();
  }, []);

  const handleRequestChat = async (leave: Leave) => {
    try {
      // Find authority by name
      const authority = authorities.find((auth: any) => auth.name === (leave.authority || leave.toWhom));
      
      if (!authority) {
        toast.error('Authority not found');
        return;
      }

      const userId = localStorage.getItem('user_id');
      if (!userId) {
        toast.error('User ID not found');
        return;
      }

      const res = await api.post('/chat/request', {
        studentId: userId,
        authorityId: authority._id,
        leaveId: leave._id || leave.id,
        requestedBy: 'student'
      });

      if (res.data.success) {
        toast.success('Chat request sent!');
        if (res.data.chat?._id) {
          setSelectedChatId(res.data.chat._id);
          setIsChatModalOpen(true);
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to request chat');
    }
  };

  const handleStatusChange = (value: string) => {
    setFilterStatus(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (leave: Leave) => {
    if (leave.status !== 'Pending') {
      toast.error("You can only edit pending leave applications");
      return;
    }
    navigate(`/edit-leave/${leave.id || leave._id}`, { state: { leave } });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "bg-green-100 text-green-700";
      case "Pending": return "bg-yellow-100 text-yellow-700";
      case "Rejected": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Applications' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  if (isLoading && leaves.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="w-screen">
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
        <Navbar />
        <div className="w-[80vw] mx-auto py-10 px-4">
          {/* Header Section */}
          <div className="mb-8">
            <button
              onClick={() => navigate(-1)}
              className="group mb-4 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform duration-200" />
              <span className="font-medium">Back to Dashboard</span>
            </button>
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-800">My Leave Applications</h1>
              <button
                onClick={() => navigate('/apply-leave')}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 transform hover:-translate-y-0.5"
              >
                Apply New Leave
              </button>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="bg-white rounded-xl shadow-md p-4 mb-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search by leave type, reason, or authority..."
                className="w-full"
              />
            </div>
            <FilterDropdown
              value={filterStatus}
              onChange={handleStatusChange}
              options={statusOptions}
              className="w-full sm:w-auto"
            />
          </div>

          {/* Leave Applications */}
          <div className="space-y-6">
            {leaves.map((leave) => (
              <div key={leave.id || leave._id} className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-800">{leave.type || leave.leaveType}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(leave.status)}`}>
                          {leave.status}
                        </span>
                        {leave.priority && leave.priority <= 2 && (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                            High Priority
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm">
                        Applied on: {new Date(leave.appliedAt || leave.createdAt || '').toLocaleDateString()}
                      </p>
                    </div>
                    {leave.status === "Pending" && (
                      <button
                        onClick={() => handleEdit(leave)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                      >
                        <PencilIcon className="w-4 h-4" />
                        Edit
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">From Date</p>
                      <p className="font-medium">
                        {new Date(leave.fromDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">To Date</p>
                      <p className="font-medium">
                        {new Date(leave.toDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Reason</p>
                    <p className="font-medium">{leave.reason}</p>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Authority</p>
                      <p className="font-medium">{leave.authority || leave.toWhom}</p>
                    </div>
                    <div className="flex gap-2">
                      {leave.remarks && (
                        <div className="max-w-xs">
                          <p className="text-sm text-gray-600">Remarks</p>
                          <p className="font-medium text-sm">{leave.remarks}</p>
                        </div>
                      )}
                      <ChatButton
                        leave={leave}
                        authorityName={leave.authority || leave.toWhom}
                        onChatClick={() => handleRequestChat(leave)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {leaves.length === 0 && !isLoading && (
              <div className="bg-white rounded-xl shadow-md p-8 text-center">
                <p className="text-gray-500">No leave applications found</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
        <Toaster />
      </div>
      <Footer />
      
      <ChatModal
        chatId={selectedChatId}
        isOpen={isChatModalOpen}
        onClose={() => {
          setIsChatModalOpen(false);
          setSelectedChatId(null);
        }}
      />
    </div>
  );
};

export default MyLeave;
