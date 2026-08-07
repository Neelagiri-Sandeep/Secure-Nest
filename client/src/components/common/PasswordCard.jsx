import { useState } from "react";
import { FiEye, FiEyeOff, FiCopy, FiEdit2, FiTrash2, FiGlobe } from "react-icons/fi";
import toast from "react-hot-toast";

const PasswordCard = ({ item, onEdit, onDelete }) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.password);
      toast.success("Password copied to clipboard");
    } catch {
      toast.error("Failed to copy password");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <FiGlobe size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {item.websiteName}
            </p>
            <p className="text-xs text-slate-500 truncate">{item.username}</p>
          </div>
        </div>
        {item.category && (
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md shrink-0">
            {item.category}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mb-4">
        <span className="text-sm text-slate-700 font-mono truncate">
          {showPassword ? item.password : "••••••••••••"}
        </span>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          <button
            onClick={() => setShowPassword((prev) => !prev)}
            className="text-slate-400 hover:text-slate-600"
          >
            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
          <button
            onClick={handleCopy}
            className="text-slate-400 hover:text-slate-600"
          >
            <FiCopy size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onEdit}
          className="flex-1 flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg py-2 hover:bg-slate-50 transition-colors"
        >
          <FiEdit2 size={14} />
          Edit
        </button>
        <button
          onClick={onDelete}
          className="flex-1 flex items-center justify-center gap-1.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg py-2 hover:bg-red-50 transition-colors"
        >
          <FiTrash2 size={14} />
          Delete
        </button>
      </div>
    </div>
  );
};

export default PasswordCard;