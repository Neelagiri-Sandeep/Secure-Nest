import { useEffect, useMemo, useState } from "react";
import { FiSearch, FiPlus, FiFileText } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";
import NoteCard from "../../components/common/NoteCard";
import NoteModal from "../../components/ui/NoteModal";
import DeleteNoteModal from "../../components/ui/DeleteNoteModal";

const CATEGORIES = ["All", "Personal", "Work", "Finance", "Legal", "Other"];

const SecureNotes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await api.get("/secure-notes");
      setNotes(response.data.data.notes);
        } catch (error) {
      const message =
        error.response?.data?.message || "Failed to load secure notes";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleAddClick = () => {
    setSelectedNote(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (note) => {
    setSelectedNote(note);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (note) => {
    setNoteToDelete(note);
    setIsDeleteModalOpen(true);
  };

  const handleModalSuccess = (savedNote, mode) => {
    if (mode === "add") {
      setNotes((prev) => [savedNote, ...prev]);
    } else {
      setNotes((prev) =>
        prev.map((note) => (note._id === savedNote._id ? savedNote : note))
      );
    }
    setIsModalOpen(false);
  };

  const handleDeleteSuccess = (deletedId) => {
    setNotes((prev) => prev.filter((note) => note._id !== deletedId));
    setIsDeleteModalOpen(false);
    setNoteToDelete(null);
  };

  const filteredNotes = useMemo(() => {
    let result = [...notes];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (note) =>
          note.title.toLowerCase().includes(term) ||
          note.content.toLowerCase().includes(term)
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter((note) => note.category === categoryFilter);
    }

    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
    } else if (sortBy === "az") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [notes, searchTerm, categoryFilter, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Secure Notes</h1>
          <p className="text-slate-500 text-sm mt-1">
            Store sensitive information safely and privately.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <FiPlus size={18} />
          Add Note
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or content..."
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
          <option value="newest">Recently Updated</option>
          <option value="oldest">Oldest First</option>
          <option value="az">Title (A-Z)</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">Loading your notes...</p>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl">
          <FiFileText className="mx-auto text-slate-300" size={40} />
          <p className="text-slate-500 text-sm mt-3">
            {notes.length === 0
              ? "You have no secure notes yet. Add your first note to get started."
              : "No notes match your search or filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onEdit={() => handleEditClick(note)}
              onDelete={() => handleDeleteClick(note)}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <NoteModal
          mode={selectedNote ? "edit" : "add"}
          initialData={selectedNote}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleModalSuccess}
        />
      )}

      {isDeleteModalOpen && noteToDelete && (
        <DeleteNoteModal
          note={noteToDelete}
          onClose={() => setIsDeleteModalOpen(false)}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
};

export default SecureNotes;