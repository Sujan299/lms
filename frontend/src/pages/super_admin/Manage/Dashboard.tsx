import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import api from "../../../services/api";
import LogoutButton from "../../../components/common/LogoutButton";
import type { Authority, PaginationMeta } from "../../../utils/types";
import SearchBar from "../../../components/common/SearchBar";
import Pagination from "../../../components/common/Pagination";
import FilterDropdown from "../../../components/common/FilterDropdown";

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'create' | 'list' | 'history'>('list');
  const [authorities, setAuthorities] = useState<Authority[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAuthorities = async (page: number = 1, role: string = 'all', search: string = '') => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      
      if (role !== 'all') {
        params.append('role', role);
      }
      
      if (search) {
        params.append('search', search);
      }

      const res = await api.get(`/superadmin/authorities?${params.toString()}`);
      
      if (res.data.success) {
        setAuthorities(res.data.authorities || []);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/superadmin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to fetch authorities");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'list') {
      fetchAuthorities(currentPage, filterRole, searchTerm);
    }
  }, [currentPage, filterRole, searchTerm, activeTab]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/superadmin/authorities", form);
      
      if (res.data.success) {
        toast.success("Authority created successfully!");
        setForm({ name: "", email: "", password: "", role: "" });
        fetchAuthorities(currentPage, filterRole, searchTerm);
        setActiveTab('list');
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/superadmin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to create authority");
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this authority?")) return;
    try {
      const res = await api.delete(`/superadmin/authorities/${id}`);
      
      if (res.data.success) {
        toast.success("Authority deleted successfully!");
        fetchAuthorities(currentPage, filterRole, searchTerm);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/superadmin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to delete authority");
      }
    }
  };

  const handleBlock = async (id: string, isBlocked: boolean) => {
    try {
      const res = await api.patch(`/superadmin/authorities/${id}/block`, { isBlocked });
      
      if (res.data.success) {
        toast.success(`Authority ${isBlocked ? 'blocked' : 'unblocked'} successfully!`);
        fetchAuthorities(currentPage, filterRole, searchTerm);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/superadmin/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to update authority status");
      }
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'Class Teacher', label: 'Class Teacher' },
    { value: 'Principal', label: 'Principal' },
    { value: 'Department Head', label: 'Department Head' },
    { value: 'Warden', label: 'Warden' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
      <div className="w-[100vw] mx-auto py-8 px-32">
        <Toaster />
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Super Admin Dashboard</h2>
          <LogoutButton redirectPath="/superadmin/login" />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('create')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'create'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Create Authority
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'list'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Authority List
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
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'create' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Create Authority User</h3>
            <form className="space-y-4" onSubmit={handleCreate}>
              <input
                type="text"
                placeholder="Name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
                minLength={6}
              />
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
              >
                <option value="">Select Role</option>
                <option value="Class Teacher">Class Teacher</option>
                <option value="Principal">Principal</option>
                <option value="Department Head">Department Head</option>
                <option value="Warden">Warden</option>
              </select>
              <button 
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all"
              >
                Create Authority
              </button>
            </form>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">Authority Users</h3>
              
              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex-1">
                  <SearchBar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search by name, email, or role..."
                    className="w-full"
                  />
                </div>
                <FilterDropdown
                  value={filterRole}
                  onChange={(value) => {
                    setFilterRole(value);
                    setCurrentPage(1);
                  }}
                  options={roleOptions}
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
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Name</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Email</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Role</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Status</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {authorities.map((auth) => (
                        <tr key={auth._id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">{auth.name}</td>
                          <td className="py-3 px-4">{auth.email}</td>
                          <td className="py-3 px-4">{auth.role}</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              auth.isBlocked 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {auth.isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button
                                className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 transition"
                                onClick={() => handleBlock(auth._id, !auth.isBlocked)}
                              >
                                {auth.isBlocked ? 'Unblock' : 'Block'}
                              </button>
                              <button
                                className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                                onClick={() => handleDelete(auth._id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {authorities.length === 0 && !isLoading && (
                  <div className="text-center py-8 text-gray-500">
                    No authorities found.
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

        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Activity History</h3>
            <p className="text-gray-500">History feature coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
