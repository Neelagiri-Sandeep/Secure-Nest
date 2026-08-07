import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiLock,
  FiFileText,
  FiHelpCircle,
  FiPlusCircle,
  FiUser,
  FiClock,
  FiShield,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";
import { useAuth } from "../../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPasswords: 0,
    totalNotes: 0,
    totalTickets: 0,
    lastLogin: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await api.get("/users/dashboard/overview");
        setStats({
          totalPasswords:
            response.data.data?.totalPasswords ??
            response.data.stats?.totalPasswords ??
            0,
        
          totalNotes:
            response.data.data?.totalNotes ??
            response.data.stats?.totalNotes ??
            0,
        
          totalTickets:
            response.data.data?.totalTickets ??
            response.data.stats?.totalTickets ??
            0,
        
          lastLogin:
            response.data.data?.lastLogin ??
            response.data.stats?.lastLogin ??
            null,
        });
      } catch (error) {
        const message =
          error.response?.data?.message || "Failed to load dashboard data";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      label: "Saved Passwords",
      value: stats.totalPasswords,
      icon: FiLock,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Secure Notes",
      value: stats.totalNotes,
      icon: FiFileText,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Support Tickets",
      value: stats.totalTickets,
      icon: FiHelpCircle,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  const quickActions = [
    {
      label: "Add New Password",
      path: "/passwords",
      icon: FiPlusCircle,
    },
    {
      label: "Add Secure Note",
      path: "/notes",
      icon: FiFileText,
    },
    {
      label: "Update Profile",
      path: "/profile",
      icon: FiUser,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.name?.split(" ")[0] || "there"}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Here's an overview of your vault's security status.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm">{card.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {loading ? "--" : card.value ?? 0}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-lg bg-slate-100 text-slate-600">
              <FiClock size={18} />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Account Activity
            </h2>
          </div>

          {loading ? (
            <p className="text-slate-400 text-sm">Loading activity...</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-600">Last Login</span>
                <span className="text-sm font-medium text-slate-800">
                  {stats.lastLogin
                    ? new Date(stats.lastLogin).toLocaleString()
                    : "No recent login recorded"}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-600">Account Email</span>
                <span className="text-sm font-medium text-slate-800">
                  {user?.email}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-600">Account Role</span>
                <span className="text-sm font-medium text-slate-800 capitalize flex items-center gap-1">
                  {user?.role === "admin" && (
                    <FiShield className="text-emerald-600" size={14} />
                  )}
                  {user?.role || "user"}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.path}
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 transition-colors"
                >
                  <Icon className="text-emerald-600" size={18} />
                  <span className="text-sm font-medium text-slate-700">
                    {action.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;