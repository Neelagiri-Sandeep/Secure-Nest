import { useState } from "react";
import { useForm } from "react-hook-form";
import { FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../../services/axios";

const SupportModal = ({ mode, initialData, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const isEditMode = mode === "edit";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      subject: initialData?.subject || "",
      message: initialData?.message || "",
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (isEditMode) {
        const response = await api.put(`/support/${initialData._id}`, data);
        toast.success("Ticket updated successfully");
        onSuccess(response.data.data.supportMessage, "edit");
            } else {
        const response = await api.post("/support", data);
        toast.success("Ticket created successfully");
        onSuccess(response.data.data.supportMessage, "add");
            }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        `Failed to ${isEditMode ? "update" : "create"} ticket`;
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
            {isEditMode ? "Edit Ticket" : "New Support Ticket"}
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
              Subject
            </label>
            <input
              type="text"
              placeholder="e.g. Unable to sync passwords"
              className={`w-full px-3 py-2.5 rounded-lg border ${
                errors.subject ? "border-red-400" : "border-slate-300"
              } focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900`}
              {...register("subject", {
                required: "Subject is required",
                minLength: {
                  value: 3,
                  message: "Subject must be at least 3 characters",
                },
              })}
            />
            {errors.subject && (
              <p className="text-red-500 text-xs mt-1">
                {errors.subject.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Message
            </label>
            <textarea
              rows={6}
              placeholder="Describe your issue in detail..."
              className={`w-full px-3 py-2.5 rounded-lg border ${
                errors.message ? "border-red-400" : "border-slate-300"
              } focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 resize-none`}
              {...register("message", {
                required: "Message is required",
                minLength: {
                  value: 10,
                  message: "Message must be at least 10 characters",
                },
              })}
            />
            {errors.message && (
              <p className="text-red-500 text-xs mt-1">
                {errors.message.message}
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

export default SupportModal;