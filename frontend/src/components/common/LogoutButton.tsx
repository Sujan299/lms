import { useNavigate } from "react-router-dom";
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

interface LogoutButtonProps {
  className?: string;
  redirectPath?: string;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({
  className = "",
  redirectPath = "/login"
}) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear all local storage
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("authority_id");
    localStorage.removeItem("authority_name");
    localStorage.removeItem("admin_id");
    localStorage.removeItem("user_type");
    
    // Redirect to login
    navigate(redirectPath);
  };

  return (
    <button
      onClick={handleLogout}
      className={`flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 ${className}`}
    >
      <ArrowRightOnRectangleIcon className="w-5 h-5" />
      <span>Logout</span>
    </button>
  );
};

export default LogoutButton;

