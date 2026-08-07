import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiUsers,
  FiLock,
  FiFileText,
  FiHelpCircle,
  FiUserPlus,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPasswords: 0,
    totalNotes: 0,
    totalTickets: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/dashboard");
      const data = response.data.data || response.data;
      setStats({
        totalUsers: data.totalUsers,
        totalPasswords: data.totalCredentials,
        totalNotes: data.totalSecureNotes,
        totalTickets: data.totalSupportTickets,
      });
      setRecentUsers(data.recentUsers || []);
      setRecentTickets(data.recentTickets || []);
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to load dashboard data";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: FiUsers,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Total Passwords",
      value: stats.totalPasswords,
      icon: FiLock,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Total Notes",
      value: stats.totalNotes,
      icon: FiFileText,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Support Tickets",
      value: stats.totalTickets,
      icon: FiHelpCircle,
      color: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Overview of platform activity and usage.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    {loading ? "--" : card.value}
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Registrations
            </h2>
            <Link
              to="/admin/users"
              className="text-sm text-emerald-600 font-medium hover:text-emerald-700"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : recentUsers.length === 0 ? (
            <div className="text-center py-8">
              <FiUserPlus className="mx-auto text-slate-300" size={32} />
              <p className="text-slate-500 text-sm mt-2">
                No recent registrations.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentUsers.map((user) => (
                <li
                  key={user._id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Support Tickets
            </h2>
            <Link
              to="/admin/support"
              className="text-sm text-emerald-600 font-medium hover:text-emerald-700"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : recentTickets.length === 0 ? (
            <div className="text-center py-8">
              <FiHelpCircle className="mx-auto text-slate-300" size={32} />
              <p className="text-slate-500 text-sm mt-2">
                No recent support tickets.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentTickets.map((ticket) => (
                <li
                  key={ticket._id}
                  className="flex items-center justify-between py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {ticket.subject}
                    </p>
                    <p className="text-xs text-slate-400">
                    {ticket.user?.email || "No Email"}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 ml-2">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;