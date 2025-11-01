import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import LogoutButton from '../components/common/LogoutButton'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const userType = localStorage.getItem("user_type");
  
  const navItems = userType === 'student' ? [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/apply-leave", label: "Apply Leave" },
    { path: "/my-leaves", label: "My Leaves" },
    { path: "/chat", label: "Chat" },
  ] : userType === 'authority' ? [
    { path: "/admin/authority-dashboard", label: "Dashboard" },
    { path: "/admin/chat", label: "Chats" },
  ] : [
    { path: "/dashboard", label: "Dashboard" },
  ];

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center">
              <span className="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-cyan-500 text-transparent bg-clip-text">
                Leave<span className="text-cyan-500">MS</span>
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200 px-3 py-2 rounded-md hover:bg-blue-50"
              >
                {item.label}
              </Link>
            ))}
            <LogoutButton />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-blue-600 focus:outline-none"
            >
              {isOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white shadow-lg">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-gray-700 hover:text-blue-600 block px-3 py-2 rounded-md text-base font-medium hover:bg-blue-50 transition-colors duration-200"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="px-3 py-2">
              <LogoutButton className="w-full" />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;