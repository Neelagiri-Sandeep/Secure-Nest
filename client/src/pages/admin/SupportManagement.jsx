import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiHelpCircle, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const STATUS_FILTERS = ["All", "Pending", "Resolved"];

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-600",
  Resolved: "bg-emerald-50 text-emerald-600",
};

const SupportManagement = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/support");
      setTickets(
        response.data.data?.messages ||
        response.data.messages ||
        []
      );
      } catch (error) {
      const message =
        error.response?.data?.message || "Failed to load support tickets";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      setUpdatingId(ticketId);
      const response = await api.patch(`/admin/support/${ticketId}/resolve`);

      setTickets((prev) =>
        prev.map((ticket) =>
          ticket._id === ticketId
  ? (response.data.data || response.data.ticket)
  : ticket
        )
      );
      toast.success("Ticket status updated");
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update ticket status";
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (ticketId) => {
    try {
      setDeletingId(ticketId);
      await api.delete(`/admin/support/${ticketId}`);
      setTickets((prev) => prev.filter((ticket) => ticket._id !== ticketId));
      toast.success("Ticket deleted successfully");
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to delete ticket";
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredTickets = useMemo(() => {
    let result = [...tickets];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (ticket) =>
          (ticket.subject || "").toLowerCase().includes(term) ||
        (ticket.user?.name || "").toLowerCase().includes(term) ||
        (ticket.user?.email || "").toLowerCase().includes(term)
      );
    }

    if (statusFilter !== "All") {
      result = result.filter((ticket) => ticket.status === statusFilter);
    }

    return result;
  }, [tickets, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Support Management
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          View and manage all user support tickets.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by subject or user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">Loading tickets...</p>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl">
          <FiHelpCircle className="mx-auto text-slate-300" size={40} />
          <p className="text-slate-500 text-sm mt-3">
            No support tickets found.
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
                    Subject
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    Created
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase">
                    Status
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {ticket.user?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {ticket.user?.email}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-700 max-w-xs truncate">
                      {ticket.subject}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={ticket.status || "Pending"}
                        disabled={updatingId === ticket._id}
                        onChange={(e) => {
                          handleStatusChange(ticket._id, e.target.value);
                        }}
                        className={`text-xs font-medium px-2 py-1.5 rounded-md border-0 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          STATUS_STYLES[ticket.status] ||
                          "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <option value="Pending">Pending</option>
<option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDelete(ticket._id)}
                        disabled={deletingId === ticket._id}
                        className="text-red-600 hover:text-red-700 disabled:opacity-50"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:hidden space-y-3">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {ticket.user?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {ticket.user?.email}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(ticket._id)}
                    disabled={deletingId === ticket._id}
                    className="text-red-600 hover:text-red-700 disabled:opacity-50"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
                <p className="text-sm text-slate-700 mb-2">
                  {ticket.subject}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </span>
                  <select
                   value={ticket.status || "Pending"}
                    disabled={updatingId === ticket._id}
                    onChange={(e) => {
                      handleStatusChange(ticket._id, e.target.value);
                    }}
                    className={`text-xs font-medium px-2 py-1.5 rounded-md border-0 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      STATUS_STYLES[ticket.status] ||
                      "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SupportManagement;