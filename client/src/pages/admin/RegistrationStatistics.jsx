import { useEffect, useState } from "react";
import { FiUserPlus, FiCalendar, FiTrendingUp, FiSun } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const RegistrationStatistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/registration-stats");
      setStats(response.data.data || response.data.stats || null);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to load registration statistics";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statCards = [
    {
      label: "Total Registrations",
      value: stats?.totalUsers || stats?.total || 0,
      icon: FiUserPlus,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "This Month",
      value: stats?.monthlyRegistrations || stats?.monthly || 0,
      icon: FiCalendar,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "This Week",
      value: stats?.weeklyRegistrations || stats?.weekly || 0,
      icon: FiTrendingUp,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Today",
      value: stats?.todayRegistrations || stats?.daily || 0,
      icon: FiSun,
      color: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Registration Statistics
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Track user growth across the platform.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">Loading statistics...</p>
        </div>
      ) : !stats ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl">
          <FiUserPlus className="mx-auto text-slate-300" size={40} />
          <p className="text-slate-500 text-sm mt-3">
            No registration data available.
          </p>
        </div>
      ) : (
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
                      {card.value ?? 0}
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
      )}
    </div>
  );
};

export default RegistrationStatistics;