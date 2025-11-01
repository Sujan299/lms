import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Student views
import Login from '../pages/student/auth/Login'
import Register from '../pages/student/auth/Register';
import Dashboard from '../pages/student/Dashboard/Dashboard';
import PrivateRoute from './PrivateRoute';
import ApplyLeave from '../pages/student/LeaveUI/ApplyLeave';
import MyLeave from '../pages/student/LeaveUI/MyLeave';
import EditLeave from '../pages/student/LeaveUI/EditLeave';


// Admin views
import AuthorityLogin from '../pages/admin/auth/Login'
import AuthorityDashboard from "../pages/admin/Dashboard/Dashboard";
import AuthorityChatPage from "../pages/admin/Chat/ChatPage";

// super admin
import SuperAdminLogin from '../pages/super_admin/auth/SuperAdminLogin'
import SuperAdminDashboard from '../pages/super_admin/Manage/Dashboard'

import StudentChatPage from "../pages/student/Chat/ChatPage";

const AppRoutes = () => {
  return (
    <Router>
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Routes>
          <Route path='/' element={<Navigate to="/login"/>} />
          {/* Student routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute />}>
            <Route index element={<Dashboard />} />
          </Route>
          <Route path="/apply-leave" element={<PrivateRoute />}>
            <Route index element={<ApplyLeave />} />
          </Route>
          <Route path="/my-leaves" element={<PrivateRoute />}>
            <Route index element={<MyLeave />} />
          </Route>
          <Route path="/edit-leave/:id" element={<PrivateRoute />}>
            <Route index element={<EditLeave />} />
          </Route>
          <Route path="/chat" element={<PrivateRoute />}>
            <Route index element={<StudentChatPage />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AuthorityLogin />} />
          <Route path="/admin/authority-dashboard" element={<AuthorityDashboard />} />
          <Route path="/admin/chat" element={<AuthorityChatPage />} />

          {/* super routes */}
          <Route path="/superadmin/login" element={<SuperAdminLogin />} />
          <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
};

export default AppRoutes;
