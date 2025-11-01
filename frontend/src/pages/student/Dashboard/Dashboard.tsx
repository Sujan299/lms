import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDaysIcon, ClockIcon, DocumentCheckIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import api from "../../../services/api";
import { toast, Toaster } from "react-hot-toast";
import Navbar from '../../../layout/Navbar';
import Footer from '../../../layout/Footer';

const Dashboard = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    name: "",
    className: "",
    rollNumber: "",
    profileImage: { url: "" }
  });

  // Add new states for leaves and stats
  const [leaveStats, setLeaveStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0
  });
  const [recentLeaves, setRecentLeaves] = useState<any[]>([]);

  const fetchUserData = async () => {
    try {
      const res = await api.get("/auth/me");
      if (res.data.success) {
        
        setUserData(res.data.user);
        console.log("Fetched user data:", res.data.user);
        // Update localStorage with user_id from response
        if (res.data.user._id) {
          localStorage.setItem("user_id", res.data.user._id);
        }
      } else {
        toast.error(res.data.message || "Failed to fetch user data");
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        // Token expired, redirect to login
        navigate("/login");
      } else {
        toast.error("Failed to fetch user data");
      }
      console.error("Fetch user error:", err);
    }
  };

  // Fetch leaves data - API now uses authentication middleware to get user ID
  const fetchLeavesData = async () => {
    try {
      // Fetch leave statistics - no need to pass userId, auth middleware handles it
      const statsRes = await api.get("/leaves/stats");
      
      if (statsRes.data.success) {
        setLeaveStats(statsRes.data.stats);
      }

      // Fetch recent leaves - API returns first 5 by default or use pagination
      const leavesRes = await api.get("/leaves/my-leaves?page=1&limit=5");

      if (leavesRes.data.success) {
        setRecentLeaves(leavesRes.data.leaves); // Get leaves from response
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        toast.error("Failed to fetch leaves data");
      }
      console.error("Fetch leaves error:", err);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchLeavesData();
  }, []);

  // Update stats to use real data
  const stats = [
    { 
      label: "Leaves Applied", 
      value: leaveStats.total, 
      color: "bg-blue-100 text-blue-600",
      icon: <DocumentCheckIcon className="w-8 h-8" />
    },
    { 
      label: "Leaves Approved", 
      value: leaveStats.approved, 
      color: "bg-green-100 text-green-600",
      icon: <CalendarDaysIcon className="w-8 h-8" />
    },
    { 
      label: "Leaves Pending", 
      value: leaveStats.pending, 
      color: "bg-yellow-100 text-yellow-600",
      icon: <ClockIcon className="w-8 h-8" />
    },
    { 
      label: "Leaves Rejected", 
      value: leaveStats.rejected, 
      color: "bg-red-100 text-red-600",
      icon: <ExclamationCircleIcon className="w-8 h-8" />
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "bg-green-100 text-green-700";
      case "Pending": return "bg-yellow-100 text-yellow-700";
      case "Rejected": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className='w-screen'>
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
        <Navbar />
        <div className="w-[80vw] mx-auto py-10 px-4">
          {/* User Info Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="flex items-center space-x-4">
              {userData.profileImage?.url ? (
                <img 
                  src={userData.profileImage.url} 
                  alt={userData.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-500"
                />
              ) : (
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {userData.name ? userData.name[0] : ""}
                  </span>
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{userData.name}</h1>
                <p className="text-gray-600">
                  {userData.className} | Roll No: {userData.rollNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-2xl p-6 shadow-lg transition-transform hover:scale-105 ${stat.color}`}
              >
                <div className="flex items-center justify-between mb-4">
                  {stat.icon}
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <span className="text-sm font-medium">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Recent Leaves Table */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Recent Leave Applications</h2>
              <button 
                onClick={() => window.location.href='/apply-leave'}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                Apply New Leave
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b-2 border-gray-200">
                    <th className="pb-4 px-4 text-gray-600">Date Applied</th>
                    <th className="pb-4 px-4 text-gray-600">Leave Type</th>
                    <th className="pb-4 px-4 text-gray-600">From</th>
                    <th className="pb-4 px-4 text-gray-600">To</th>
                    <th className="pb-4 px-4 text-gray-600">Authority</th>
                    <th className="pb-4 px-4 text-gray-600">Reason</th>
                    <th className="pb-4 px-4 text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeaves.map((leave: any) => (
                    <tr key={leave.id || leave._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        {leave.appliedAt ? new Date(leave.appliedAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-4 px-4">{leave.type || leave.leaveType}</td>
                      <td className="py-4 px-4">
                        {leave.fromDate ? new Date(leave.fromDate).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-4 px-4">
                        {leave.toDate ? new Date(leave.toDate).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-4 px-4">{leave.authority || leave.toWhom || '-'}</td>
                      <td className="py-4 px-4">
                        <span className="truncate block max-w-xs" title={leave.reason || ''}>
                          {leave.reason || '-'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(leave.status || 'Pending')}`}>
                          {leave.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {recentLeaves.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-4 px-4 text-center text-gray-500">
                        No recent leave applications
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <Toaster />
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;