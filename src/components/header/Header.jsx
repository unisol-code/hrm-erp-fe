import { useEffect, useRef, useState } from "react";
import { FaBell } from "react-icons/fa";
import { IoIosSettings } from "react-icons/io";
import { IoLogOut } from "react-icons/io5";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { FiMenu } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import useDashboard from "../../hooks/unisol/hrDashboard/useDashborad";
import Profile from "../../assets/images/profile-image.png";
import { useSignIn } from "../../hooks/auth/useSignIn";
import { useSetRecoilState } from "recoil";
import { userAuthState } from "../../state/isAuthenticatedAtom";

const Header = ({ onMenuClick }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationCount, setNotificationCount] = useState(3); // Example count
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
  const profileMenuRef = useRef(null);
  const navigate = useNavigate();
  const open = Boolean(anchorEl);
  const superAdminId = sessionStorage.getItem("superAdminId");
  const name = sessionStorage.getItem("name");
  const profile = sessionStorage.getItem("profile");
  const isHR = sessionStorage.getItem("isHrLogin");
  const isSuperAdminLogin = sessionStorage.getItem("isSuperAdminLogin");
  const { fetchUserAllNotification } = useDashboard();
  const { resetSuperAdmin, resetHRLogin } = useSignIn();
  const setUserInfo = useSetRecoilState(userAuthState);

  const handleNotificationClick = (event) => {
    navigate(`/allNotification/${superAdminId}`);
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuToggle = (event) => {
    event.stopPropagation();
    if (!isProfileMenuOpen && profileMenuRef.current) {
      const rect = profileMenuRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + 8,
        right: Math.max(window.innerWidth - rect.right, 8),
      });
    }
    setIsProfileMenuOpen((prev) => !prev);
  };

  const handleLogout = () => {
    sessionStorage.clear();
    localStorage.clear();
    setUserInfo({ isAuthenticated: false });
    resetSuperAdmin();
    resetHRLogin();
    navigate("/");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isProfileMenuOpen && !event.target.closest('.profile-menu-container')) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  useEffect(() => {
    if (superAdminId) {
      fetchUserAllNotification(superAdminId);
    }
  }, []);

  return (
    <div className="bg-gradient-to-r from-white to-gray-50 h-16 md:h-[70px] px-4 md:px-6 flex justify-between items-center gap-2 sticky top-0 z-50 shadow-lg border-b border-gray-100 min-w-0">
      {/* Mobile menu toggle */}
      <button
        type="button"
        onClick={onMenuClick}
        className="md:hidden p-2.5 -ml-1 rounded-xl text-gray-700 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-100 transition-all flex-shrink-0"
        aria-label="Open sidebar menu"
      >
        <FiMenu className="text-2xl" />
      </button>

      {/* Right Side: Icons and Profile */}
      <div className="ml-auto flex items-center gap-3 sm:gap-6 min-w-0 shrink-0">
        {/* Notification Bell with Badge */}
        <div className="relative">
          <button
            onClick={handleNotificationClick}
            className="relative p-2.5 rounded-xl bg-gray-50 hover:bg-white hover:shadow-md border border-gray-100 transition-all duration-200 group"
            aria-label="Notifications"
          >
            <FaBell className="text-gray-600 text-lg group-hover:text-blue-600 transition-colors duration-200" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 animate-pulse">
                {/* {notificationCount} */}
              </span>
            )}
          </button>
        </div>

        {/* Divider */}
        <div className="w-[1px] h-8 bg-gradient-to-b from-transparent via-gray-300 to-transparent" />

        {/* Profile Section */}
        <div ref={profileMenuRef} className="relative profile-menu-container">
          <button
            onClick={handleProfileMenuToggle}
            className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-gray-50 transition-all duration-200 group"
          >
            <div className="relative">
              <img
                src={profile || Profile}
                className="w-10 h-10 object-cover rounded-full border-2 border-white group-hover:border-blue-200 transition-all duration-300 shadow-sm"
                alt="Profile"
              />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            </div>

            <div className="hidden sm:flex flex-col items-start">
              <span className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                {name || "Admin"}
              </span>
              <span className="text-xs text-gray-500">
                {isSuperAdminLogin ? "Super Admin" : isHR ? "HR Manager" : "Admin"}
              </span>
            </div>

            <MdOutlineKeyboardArrowDown
              className={`text-gray-400 text-xl transition-transform duration-200 ${isProfileMenuOpen ? "rotate-180" : ""
                }`}
            />
          </button>

          {/* Profile Dropdown Menu */}
          {isProfileMenuOpen && (
            <div
              className="fixed w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 animate-fadeIn"
              style={{ top: menuPosition.top, right: menuPosition.right }}
            >
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">{name || "Admin"}</p>
                <p className="text-xs text-gray-500 truncate">
                  {isSuperAdminLogin ? "Super Administrator" : isHR ? "Human Resources" : "System Administrator"}
                </p>
              </div>

              {/* <Link
                to="/profile"
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                <IoIosSettings className="text-lg" />
                <span>Profile Settings</span>
              </Link> */}

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100"
              >
                <IoLogOut className="text-lg" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;