import { useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import LoginForm from "../../../components/auth/LoginForm";

const AuthorityLogin = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    setTimeout(() => navigate("/admin/authority-dashboard"), 1500);
  };

  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-indigo-200 via-blue-100 to-cyan-200 flex items-center justify-center px-4">
      <Toaster />
      <LoginForm
        title="Authority Login 🔐"
        subtitle="Sign in to your authority/admin account"
        loginEndpoint="/auth/authority-login"
        onSuccess={handleSuccess}
        redirectPath="/admin/authority-dashboard"
        showSignupLink={false}
      />
    </div>
  );
};

export default AuthorityLogin;
