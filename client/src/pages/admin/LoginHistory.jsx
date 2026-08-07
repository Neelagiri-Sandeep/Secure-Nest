import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiClock } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const LoginHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/login-history");
      setHistory(
        response.data.data?.history ||
        response.data.history ||
        []
      );    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to load login history";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredHistory = useMemo(() => {
    if (!searchTerm.trim()) return history;
    const term = searchTerm.toLowerCase();
    return history.filter(
      (entry) =>
        (entry.user?.name || "").toLowerCase().includes(term) ||
      (entry.email || "").toLowerCase().includes(term) ||
      (entry.ipAddress || "").toLowerCase().includes(term)
    );
  }, [history, searchTerm]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Login History</h1>
        <p className="text-slate-500 text-sm mt-1">
          Track user login activity across the platform.
        </p>
      </div>

      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by user, email or IP address..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white sm:max-w-md"
        />
      </div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">Loading login history...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl">
          <FiClock className="mx-auto text-slate-300" size={40} />
          <p className="text-slate-500 text-sm mt-3">
            No login history found.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    User
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    Email
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    IP Address
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    Browser
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    Device
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    Login Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((entry) => (
                  <tr key={entry._id}>
                    <td className="px-5 py-4 text-sm font-medium text-slate-800">
                      {entry.user?.name || "Unknown"}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                    {entry.email || "No Email"}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600 font-mono">
                    {entry.ipAddress || "N/A"}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                    {entry.browser || "Unknown"}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                    {entry.device || "Unknown"}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {new Date(entry.loginTime).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:hidden space-y-3">
            {filteredHistory.map((entry) => (
              <div
                key={entry._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {entry.user?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-slate-400">{entry.email || "No Email"}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(entry.loginTime).toLocaleDateString()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 mt-3">
                  <p>
                    <span className="text-slate-400">IP:</span>{" "}
                    {entry.ipAddress || "N/A"}
                  </p>
                  <p>
                    <span className="text-slate-400">Browser:</span>{" "}
                    {entry.browser || "Unknown"}
                  </p>
                  <p className="col-span-2">
                    <span className="text-slate-400">Device:</span>{" "}
                    {entry.device || "Unknown"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LoginHistory;