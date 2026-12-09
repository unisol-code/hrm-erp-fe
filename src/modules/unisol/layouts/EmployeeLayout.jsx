import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import EmployeeHeader from "../../../components/header/EmployeeHeader";
import EmployeeSidebar from "../../../components/sidebar/EmployeeSidebar";
import { useTheme } from "../../../hooks/theme/useTheme";

const EmployeeLayout = ({ children, setActiveTab }) => {
  const { theme } = useTheme();
  const { pathname } = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Close the mobile drawer whenever the route changes (link click / navigation)
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [pathname]);

  return (
    <div className="flex h-[100dvh] overflow-hidden">
      {/* Desktop sidebar (hidden below md) */}
      <div className="hidden md:block flex-shrink-0 relative overflow-visible">
        <EmployeeSidebar setActiveTab={setActiveTab} />
      </div>

      {/* Mobile drawer backdrop */}
      <div
        onClick={() => setIsMobileSidebarOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 md:hidden transition-opacity duration-300 ${
          isMobileSidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      />

      {/* Mobile drawer */}
      <div
        className={`fixed top-0 left-0 z-[60] h-full w-[300px] max-w-[85vw] md:hidden shadow-2xl transition-transform duration-300 ease-in-out ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <EmployeeSidebar setActiveTab={setActiveTab} isMobileDrawer />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col w-full min-w-0 min-h-0">
        <EmployeeHeader onMenuClick={() => setIsMobileSidebarOpen(true)} />
        <div
          style={{ backgroundColor: theme?.backgroundColor }}
          className="flex-1 overflow-auto min-w-0"
        >
          <div className="w-full max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 md:px-6 2xl:px-10 py-4 text-sm md:text-base 2xl:text-lg">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeLayout;
