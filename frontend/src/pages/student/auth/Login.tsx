import { useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import LoginForm from "../../../components/auth/LoginForm";

const Login = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    setTimeout(() => navigate("/dashboard"), 1500);
  };

  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-indigo-200 via-blue-100 to-cyan-200 flex items-center justify-center px-4">
      <Toaster />
      <LoginForm
        title="Welcome Back 👋"
        subtitle="Sign in to your student account"
        loginEndpoint="/auth/login"
        onSuccess={handleSuccess}
        redirectPath="/dashboard"
        showSignupLink={true}
        signupPath="/signup"
        showAdminLink={true}
        adminPath="/admin/login"
      />
    </div>
  );
};

export default Login;
