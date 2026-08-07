import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiLock,
  FiFileText,
  FiUser,
  FiHelpCircle,
  FiShield,
  FiX,
  FiUsers,
  FiClock,
  FiBarChart2,
  FiLifeBuoy,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";

const userNavItems = [
  { label: "Dashboard", path: "/dashboard", icon: FiGrid },
  { label: "Password Vault", path: "/passwords", icon: FiLock },
  { label: "Secure Notes", path: "/notes", icon: FiFileText },
  { label: "Profile", path: "/profile", icon: FiUser },
  { label: "Support", path: "/support", icon: FiHelpCircle },
];

const adminNavItems = [
  { label: "Admin Dashboard", path: "/admin/dashboard", icon: FiGrid },
  { label: "User Management", path: "/admin/users", icon: FiUsers },
  { label: "Login History", path: "/admin/login-history", icon: FiClock },
  {
    label: "Registration Stats",
    path: "/admin/registration-stats",
    icon: FiBarChart2,
  },
  { label: "Support Management", path: "/admin/support", icon: FiLifeBuoy },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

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
            <span className="text-white font-semibold tracking-tight">
              Secure Nest
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <FiX size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase mb-2">
            Menu
          </p>
          {userNavItems.map((item) => {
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

          {isAdmin && (
            <>
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase mt-6 mb-2">
                Admin
              </p>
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
            </>
          )}
        </nav>

        <div className="px-4 py-4 border-t border-slate-800">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Secure Nest
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;