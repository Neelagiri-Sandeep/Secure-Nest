import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiPlus, FiShield } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";
import PasswordCard from "../../components/common/PasswordCard";
import PasswordModal from "../../components/ui/PasswordModal";
import DeletePasswordModal from "../../components/ui/DeletePasswordModal";

const CATEGORIES = [
  "All",
  "Social",
  "Work",
  "Banking",
  "Shopping",
  "Education",
  "Other",
];
const Vault = () => {
  const [passwords, setPasswords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPassword, setSelectedPassword] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [passwordToDelete, setPasswordToDelete] = useState(null);

  const fetchPasswords = async () => {
    try {
      setLoading(true);
      const response = await api.get("/credentials");
      setPasswords(response.data.data.credentials);
            } catch (error) {
      const message =
        error.response?.data?.message || "Failed to load vault items";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasswords();
  }, []);

  const handleAddClick = () => {
    setSelectedPassword(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (item) => {
    setSelectedPassword(item);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (item) => {
    setPasswordToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const handleModalSuccess = (savedItem, mode) => {
    if (mode === "add") {
      setPasswords((prev) => [savedItem, ...prev]);
    } else {
      setPasswords((prev) =>
        prev.map((item) => (item._id === savedItem._id ? savedItem : item))
      );
    }
    setIsModalOpen(false);
  };

  const handleDeleteSuccess = (deletedId) => {
    setPasswords((prev) => prev.filter((item) => item._id !== deletedId));
    setIsDeleteModalOpen(false);
    setPasswordToDelete(null);
  };

  const filteredPasswords = useMemo(() => {
    let result = [...passwords];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          (item.websiteName || "").toLowerCase().includes(term) ||
          (item.username || "").toLowerCase().includes(term)
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter((item) => item.category === categoryFilter);
    }

    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === "az") {
      result.sort((a, b) =>
        (a.website || "").localeCompare(b.website || "")
      );
    }

    return result;
  }, [passwords, searchTerm, categoryFilter, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Password Vault</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage and secure all your saved credentials.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <FiPlus size={18} />
          Add Password
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by website or username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="az">Website (A-Z)</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">Loading your vault...</p>
        </div>
      ) : filteredPasswords.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl">
          <FiShield className="mx-auto text-slate-300" size={40} />
          <p className="text-slate-500 text-sm mt-3">
            {passwords.length === 0
              ? "Your vault is empty. Add your first password to get started."
              : "No passwords match your search or filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPasswords.map((item) => (
            <PasswordCard
              key={item._id}
              item={item}
              onEdit={() => handleEditClick(item)}
              onDelete={() => handleDeleteClick(item)}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <PasswordModal
          mode={selectedPassword ? "edit" : "add"}
          initialData={selectedPassword}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleModalSuccess}
        />
      )}

      {isDeleteModalOpen && passwordToDelete && (
        <DeletePasswordModal
          passwordItem={passwordToDelete}
          onClose={() => setIsDeleteModalOpen(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
};

export default Vault;