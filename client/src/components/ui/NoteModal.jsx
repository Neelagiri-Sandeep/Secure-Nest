import { useState } from "react";
import { useForm } from "react-hook-form";
import { FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const CATEGORIES = ["Personal", "Work", "Finance", "Legal", "Other"];

const NoteModal = ({ mode, initialData, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const isEditMode = mode === "edit";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialData?.title || "",
      category: initialData?.category || "Other",
      content: initialData?.content || "",
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (isEditMode) {
        const response = await api.put(`/secure-notes/${initialData._id}`, data);
        toast.success("Note updated successfully");
        onSuccess(response.data.data.note, "edit");
            } else {
        const response = await api.post("/secure-notes", data);
        toast.success("Note added successfully");
        onSuccess(response.data.data.note, "add");
            }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        `Failed to ${isEditMode ? "update" : "add"} note`;
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditMode ? "Edit Note" : "Add New Note"}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Title
            </label>
            <input
              type="text"
              placeholder="e.g. Wi-Fi Recovery Codes"
              className={`w-full px-3 py-2.5 rounded-lg border ${
                errors.title ? "border-red-400" : "border-slate-300"
              } focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900`}
              {...register("title", {
                required: "Title is required",
              })}
            />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              {...register("category")}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Note Content
            </label>
            <textarea
              rows={6}
              placeholder="Write your secure note here..."
              className={`w-full px-3 py-2.5 rounded-lg border ${
                errors.content ? "border-red-400" : "border-slate-300"
              } focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 resize-none`}
              {...register("content", {
                required: "Note content is required",
                minLength: {
                  value: 3,
                  message: "Content must be at least 3 characters",
                },
              })}
            />
            {errors.content && (
              <p className="text-red-500 text-xs mt-1">
                {errors.content.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-slate-300 text-slate-700 font-medium py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteModal;