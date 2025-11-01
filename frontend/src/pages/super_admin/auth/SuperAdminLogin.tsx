import { useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import LoginForm from "../../../components/auth/LoginForm";

const SuperAdminLogin = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    setTimeout(() => navigate("/superadmin/dashboard"), 1500);
  };

  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-indigo-200 via-blue-100 to-cyan-200 flex items-center justify-center px-4">
      <Toaster />
      <LoginForm
        title="Super Admin Login 👑"
        subtitle="Sign in to your super admin account"
        loginEndpoint="/superadmin/login"
        onSuccess={handleSuccess}
        redirectPath="/superadmin/dashboard"
        showSignupLink={false}
      />
    </div>
  );
};

export default SuperAdminLogin;
