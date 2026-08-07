import { useState } from "react";
import { FiAlertTriangle, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const DeletePasswordModal = ({ passwordItem, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      await api.delete(`/credentials/${passwordItem._id}`);
      toast.success("Password deleted successfully");
      onSuccess(passwordItem._id);
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to delete password";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">
            Delete Password
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start gap-3 mb-6">
            <div className="p-2.5 rounded-lg bg-red-50 text-red-600 shrink-0">
              <FiAlertTriangle size={20} />
            </div>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete the password for{" "}
              <span className="font-semibold text-slate-900">
              {passwordItem.websiteName}
              </span>
              ? This action cannot be undone.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 border border-slate-300 text-slate-700 font-medium py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {loading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeletePasswordModal;