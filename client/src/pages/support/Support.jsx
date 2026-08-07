import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiPlus, FiHelpCircle } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";
import SupportCard from "../../components/common/SupportCard";
import SupportModal from "../../components/ui/SupportModal";
import DeleteSupportModal from "../../components/ui/DeleteSupportModal";

const Support = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await api.get("/support");
      setTickets(response.data.data.tickets);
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

  const handleAddClick = () => {
    setSelectedTicket(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (ticket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (ticket) => {
    setTicketToDelete(ticket);
    setIsDeleteModalOpen(true);
  };

  const handleModalSuccess = (savedTicket, mode) => {
    if (mode === "add") {
      setTickets((prev) => [savedTicket, ...prev]);
    } else {
      setTickets((prev) =>
        prev.map((ticket) =>
          ticket._id === savedTicket._id ? savedTicket : ticket
        )
      );
    }
    setIsModalOpen(false);
  };

  const handleDeleteSuccess = (deletedId) => {
    setTickets((prev) => prev.filter((ticket) => ticket._id !== deletedId));
    setIsDeleteModalOpen(false);
    setTicketToDelete(null);
  };

  const filteredTickets = useMemo(() => {
    if (!searchTerm.trim()) return tickets;
    const term = searchTerm.toLowerCase();
    return tickets.filter(
      (ticket) =>
        (ticket.subject || "").toLowerCase().includes(term) ||
      (ticket.message || "").toLowerCase().includes(term)
    );
  }, [tickets, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Support Tickets
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Reach out to our team and track your requests.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <FiPlus size={18} />
          New Ticket
        </button>
      </div>

      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search tickets by subject or message..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white sm:max-w-md"
        />
      </div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">Loading your tickets...</p>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl">
          <FiHelpCircle className="mx-auto text-slate-300" size={40} />
          <p className="text-slate-500 text-sm mt-3">
            {tickets.length === 0
              ? "You haven't raised any support tickets yet."
              : "No tickets match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTickets.map((ticket) => (
            <SupportCard
              key={ticket._id}
              ticket={ticket}
              onEdit={() => handleEditClick(ticket)}
              onDelete={() => handleDeleteClick(ticket)}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <SupportModal
          mode={selectedTicket ? "edit" : "add"}
          initialData={selectedTicket}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleModalSuccess}
        />
      )}

      {isDeleteModalOpen && ticketToDelete && (
        <DeleteSupportModal
          ticket={ticketToDelete}
          onClose={() => setIsDeleteModalOpen(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
};

export default Support;