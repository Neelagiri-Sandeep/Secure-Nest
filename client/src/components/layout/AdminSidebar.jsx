import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiUsers,
  FiLifeBuoy,
  FiClock,
  FiBarChart2,
  FiUser,
  FiLogOut,
  FiShield,
  FiX,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const adminNavItems = [
  { label: "Dashboard", path: "/admin/dashboard", icon: FiGrid },
  { label: "User Management", path: "/admin/users", icon: FiUsers },
  { label: "Support Management", path: "/admin/support", icon: FiLifeBuoy },
  { label: "Login History", path: "/admin/login-history", icon: FiClock },
  {
    label: "Registration Statistics",
    path: "/admin/registration-stats",
    icon: FiBarChart2,
  },
  { label: "Profile", path: "/admin/profile", icon: FiUser },
];

const AdminSidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-emerald-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 h-full w-64 bg-slate-950 flex flex-col z-40 transform transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-1.5 rounded-lg">
              <FiShield className="text-emerald-400" size={18} />
            </div>
            <div>
              <span className="text-white font-semibold tracking-tight block leading-tight">
                Secure Nest
              </span>
              <span className="text-[10px] text-emerald-400 font-medium tracking-wide uppercase">
                Admin Panel
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <FiX size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={linkClasses}
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <FiLogOut size={18} />
            Logout
          </button>
          <p className="text-xs text-slate-600 mt-3 px-1">
            &copy; {new Date().getFullYear()} Secure Nest
          </p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;