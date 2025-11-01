import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import api from "../../../services/api";
import LogoutButton from "../../../components/common/LogoutButton";
import SearchBar from "../../../components/common/SearchBar";
import Pagination from "../../../components/common/Pagination";
import FilterDropdown from "../../../components/common/FilterDropdown";
import ChatButton from "../../../components/chat/ChatButton";
import ChatModal from "../../../components/chat/ChatModal";
import ChatList from "../../../components/chat/ChatList";
import type { Leave, PaginationMeta } from "../../../utils/types";

const AuthorityDashboard = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [activeTab, setActiveTab] = useState<'applications' | 'history' | 'chats'>('applications');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [authorityId, setAuthorityId] = useState<string | null>(null);

  // NEW: remarks modal state
  const [isRemarksModalOpen, setIsRemarksModalOpen] = useState(false);
  const [remarksForLeaveId, setRemarksForLeaveId] = useState<string | null>(null);
  const [remarksForStatus, setRemarksForStatus] = useState<string | null>(null);
  const [remarksText, setRemarksText] = useState<string>('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // NEW: date modal state
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [dateModalLeaveId, setDateModalLeaveId] = useState<string | null>(null);
  const [newFromDate, setNewFromDate] = useState('');
  const [newToDate, setNewToDate] = useState('');
  const [isUpdatingDates, setIsUpdatingDates] = useState(false);

  // Fetch authority profile to get name and ID
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/auth/authority-profile");
        if (res.data.success && res.data.authority) {
          localStorage.setItem("authority_name", res.data.authority.name);
          localStorage.setItem("authority_id", res.data.authority._id);
          setAuthorityId(res.data.authority._id);
        }
      } catch (err: any) {
        if (err.response?.status === 401) {
          navigate("/admin/login");
        }
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleRequestChat = async (leave: Leave) => {
    try {
      const authId = localStorage.getItem("authority_id");
      if (!authId) {
        toast.error('Authority ID not found');
        return;
      }

      const res = await api.post('/chat/request', {
        studentId: leave.userId || typeof leave.userId === 'object' ? (leave.userId as any)?._id : leave.userId,
        authorityId: authId,
        leaveId: leave._id || leave.id,
        requestedBy: 'authority'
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

  const fetchApplications = async (page: number = 1, status: string = 'all', priority: string = 'all', search: string = '') => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      
      if (status !== 'all') {
        params.append('status', status);
      }
      
      if (priority !== 'all') {
        params.append('priority', priority);
      }
      
      if (search) {
        params.append('search', search);
      }

      // Use the correct endpoint: /api/leaves/authority-applications (not /api/auth/authority-applications)
      const res = await api.get(`/leaves/authority-applications?${params.toString()}`);
      
      if (res.data.success) {
        setApplications(res.data.leaves || []);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/admin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to fetch applications");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'applications') {
      fetchApplications(currentPage, filterStatus, filterPriority, searchTerm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filterStatus, filterPriority, searchTerm, activeTab]);

  const fetchHistory = async (page: number = 1, status: string = 'all', search: string = '') => {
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

      const res = await api.get(`/leaves/authority-history?${params.toString()}`);
      
      if (res.data.success) {
        setApplications(res.data.leaves || []);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/admin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to fetch history");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory(currentPage, filterStatus, searchTerm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filterStatus, searchTerm, activeTab]);

  const openRemarksModal = (leaveId: string, status: string) => {
    setRemarksForLeaveId(leaveId);
    setRemarksForStatus(status);
    setRemarksText('');
    setIsRemarksModalOpen(true);
  };

  const closeRemarksModal = () => {
    setIsRemarksModalOpen(false);
    setRemarksForLeaveId(null);
    setRemarksForStatus(null);
    setRemarksText('');
    setIsUpdatingStatus(false);
  };

  const handleStatusUpdate = async (leaveId: string, status: string, remarks: string) => {
    try {
      setIsUpdatingStatus(true);
      const res = await api.patch(`/leaves/update-status/${leaveId}`, { status, remarks });

      if (res.data.success) {
        toast.success(`Application ${status.toLowerCase()} successfully!`);
        fetchApplications(currentPage, filterStatus, filterPriority, searchTerm);
        closeRemarksModal();
      } else {
        toast.error(res.data.message || 'Failed to update status');
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/admin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to update status");
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Add these functions
  const openDateModal = (leaveId: string, currentFromDate: string, currentToDate: string) => {
    setDateModalLeaveId(leaveId);
    setNewFromDate(new Date(currentFromDate).toISOString().split('T')[0]);
    setNewToDate(new Date(currentToDate).toISOString().split('T')[0]);
    setIsDateModalOpen(true);
  };
  
  const closeDateModal = () => {
    setIsDateModalOpen(false);
    setDateModalLeaveId(null);
    setNewFromDate('');
    setNewToDate('');
    setIsUpdatingDates(false);
  };
  
  // Update your handleDateUpdate function
  const handleDateUpdate = async (leaveId: string, fromDate: string, toDate: string) => {
    try {
      setIsUpdatingDates(true);
      const res = await api.patch(`/leaves/update-dates/${leaveId}`, { fromDate, toDate });
      
      if (res.data.success) {
        toast.success("Leave dates updated successfully!");
        fetchApplications(currentPage, filterStatus, filterPriority, searchTerm);
        closeDateModal();
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/admin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to update dates");
      }
    } finally {
      setIsUpdatingDates(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "bg-green-100 text-green-700";
      case "Pending": return "bg-yellow-100 text-yellow-700";
      case "Rejected": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityBadge = (priority?: number) => {
    if (!priority) return null;
    if (priority === 1) {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">High Priority</span>;
    } else if (priority === 2) {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">Medium-High</span>;
    }
    return null;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Approved', label: 'Approved' },
    { value: 'Rejected', label: 'Rejected' },
  ];

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    { value: '1', label: 'High Priority (Sick Leave)' },
    { value: '2', label: 'Medium-High (Medical Leave)' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
      <div className="w-[100vw] mx-auto py-8 px-32">
        <Toaster />

        {/* REMARKS MODAL */}
        {isRemarksModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="px-6 py-4 bg-indigo-600">
                <h3 className="text-white text-lg font-semibold">
                  {remarksForStatus} Leave
                </h3>
                <p className="text-indigo-100 text-sm mt-1">Add optional remarks for this action</p>
              </div>
              <div className="p-6">
                <label className="block text-sm text-gray-700 mb-2">Remarks (optional)</label>
                <textarea
                  value={remarksText}
                  onChange={(e) => setRemarksText(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-200 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  placeholder="Enter remarks for the student (reason, instructions, etc.)"
                />
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50">
                <button
                  onClick={closeRemarksModal}
                  className="px-4 py-2 rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!remarksForLeaveId || !remarksForStatus) return;
                    handleStatusUpdate(remarksForLeaveId, remarksForStatus, remarksText);
                  }}
                  disabled={isUpdatingStatus}
                  className={`px-4 py-2 rounded-md text-white font-semibold ${isUpdatingStatus ? 'bg-indigo-300' : remarksForStatus == "Approved" ? 'bg-green-600 hover:bg-green-700' : "bg-red-600 hover:bg-red-700"}`}
                >
                  {isUpdatingStatus ? 'Updating...' : `${remarksForStatus}`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DATE MODAL */}
        {isDateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="px-6 py-4 bg-blue-600">
                <h3 className="text-white text-lg font-semibold">
                  Update Leave Dates
                </h3>
                <p className="text-blue-100 text-sm mt-1">
                  Modify the from and to dates for this leave application
                </p>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">From Date</label>
                  <input
                    type="date"
                    value={newFromDate}
                    onChange={(e) => setNewFromDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-700 mb-2">To Date</label>
                  <input
                    type="date"
                    value={newToDate}
                    onChange={(e) => setNewToDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50">
                <button
                  onClick={closeDateModal}
                  className="px-4 py-2 rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!dateModalLeaveId || !newFromDate || !newToDate) return;
                    handleDateUpdate(dateModalLeaveId, newFromDate, newToDate);
                  }}
                  disabled={isUpdatingDates || !newFromDate || !newToDate}
                  className={`px-4 py-2 rounded-md text-white font-semibold ${
                    isUpdatingDates || !newFromDate || !newToDate
                      ? 'bg-blue-300'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isUpdatingDates ? 'Updating...' : 'Update Dates'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Authority Dashboard</h2>
          <LogoutButton redirectPath="/admin/login" />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('applications')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'applications'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Leave Applications
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'history'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              History
            </button>
            <button
              onClick={() => setActiveTab('chats')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'chats'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Chats
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">Leave Applications</h3>
              
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex-1">
                  <SearchBar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search by name, leave type, or reason..."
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
                <FilterDropdown
                  value={filterPriority}
                  onChange={(value) => {
                    setFilterPriority(value);
                    setCurrentPage(1);
                  }}
                  options={priorityOptions}
                  className="w-full sm:w-auto"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <>
                <div className="space-y-6">
                  {applications.map((app) => (
                    <div key={app._id} className="bg-gray-50 rounded-xl shadow-md p-6 border-l-4 border-blue-500">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-gray-800">{app.leaveType}</h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status || 'Pending')}`}>
                              {app.status || 'Pending'}
                            </span>
                            {getPriorityBadge(app.priority)}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <p className="text-sm text-gray-600">Student Name</p>
                              <p className="font-medium">{app.name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Class & Roll No</p>
                              <p className="font-medium">{app.className} - {app.rollNumber}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">From Date</p>
                              <p className="font-medium">{new Date(app.fromDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">To Date</p>
                              <p className="font-medium">{new Date(app.toDate).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="mb-3">
                            <p className="text-sm text-gray-600">Reason</p>
                            <p className="font-medium">{app.reason}</p>
                          </div>
                          <div className="text-sm text-gray-500">
                            Applied on: {new Date(app.appliedAt || app.createdAt || '').toLocaleString()}
                          </div>
                          {app.remarks && (
                            <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                              <p className="text-sm text-gray-600">Remarks</p>
                              <p className="font-medium text-sm">{app.remarks}</p>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                          {app.status === 'Pending' && (
                            <>
                              <button
                                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition font-semibold"
                                // Replace prompt with modal opener
                                onClick={() => openRemarksModal(app._id || '', "Approved")}
                              >
                                Approve
                              </button>
                              <button
                                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition font-semibold"
                                onClick={() => openRemarksModal(app._id || '', "Rejected")}
                              >
                                Reject
                              </button>
                              <button
                                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition font-semibold text-sm"
                                onClick={() => openDateModal(app._id || '', app.fromDate, app.toDate)}
                              >
                                Edit Dates
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {applications.length === 0 && !isLoading && (
                  <div className="text-center py-8 text-gray-500">
                    No applications found.
                  </div>
                )}

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="mt-6">
                    <Pagination
                      currentPage={pagination.currentPage}
                      totalPages={pagination.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'chats' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <ChatList onSelectChat={(chatId) => {
              setSelectedChatId(chatId);
              setIsChatModalOpen(true);
            }} />
            <ChatModal
              chatId={selectedChatId}
              isOpen={isChatModalOpen}
              onClose={() => {
                setIsChatModalOpen(false);
                setSelectedChatId(null);
              }}
            />
            {/* hello world */}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">Activity History</h3>
              
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex-1">
                  <SearchBar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search by name, leave type, or reason..."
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
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <>
                <div className="space-y-6">
                  {applications.map((app) => (
                    <div key={app._id} className="bg-gray-50 rounded-xl shadow-md p-6 border-l-4 border-gray-400">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-gray-800">{app.leaveType}</h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status || 'Pending')}`}>
                              {app.status || 'Pending'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <p className="text-sm text-gray-600">Student Name</p>
                              <p className="font-medium">{app.name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">From Date</p>
                              <p className="font-medium">{new Date(app.fromDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">To Date</p>
                              <p className="font-medium">{new Date(app.toDate).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            Reviewed on: {app.reviewedAt ? new Date(app.reviewedAt).toLocaleString() : 'N/A'}
                          </div>
                          {app.remarks && (
                            <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                              <p className="text-sm text-gray-600">Remarks</p>
                              <p className="font-medium text-sm">{app.remarks}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {applications.length === 0 && !isLoading && (
                  <div className="text-center py-8 text-gray-500">
                    No history found.
                  </div>
                )}

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="mt-6">
                    <Pagination
                      currentPage={pagination.currentPage}
                      totalPages={pagination.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthorityDashboard;
