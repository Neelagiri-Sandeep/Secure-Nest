import { useState } from "react";
import { FiEdit2, FiTrash2, FiEye, FiX, FiClock } from "react-icons/fi";

const STATUS_STYLES = {
  Open: "bg-emerald-50 text-emerald-600",
  Closed: "bg-slate-100 text-slate-500",
  Pending: "bg-amber-50 text-amber-600",
};

const SupportCard = ({ ticket, onEdit, onDelete }) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const previewText =
  (ticket.message || "").length > 90
      ? `${ticket.message.slice(0, 90)}...`
      : (ticket.message || "");

  const statusClass =
    STATUS_STYLES[ticket.status] || "bg-slate-100 text-slate-500";

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {ticket.subject}
            </p>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
              <FiClock size={12} />
              {new Date(ticket.createdAt).toLocaleDateString()}
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-1 rounded-md shrink-0 ${statusClass}`}
          >
            {ticket.status || "Open"}
          </span>
        </div>

        <p className="text-sm text-slate-600 mb-4 flex-1">{previewText}</p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="flex-1 flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg py-2 hover:bg-slate-50 transition-colors"
          >
            <FiEye size={14} />
            View
          </button>
        </div>
      </div>

      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 truncate">
                {ticket.subject}
              </h2>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="text-slate-400 hover:text-slate-600 shrink-0"
              >
                <FiX size={20} />
              </button>
            </div>
            <div className="p-6">
              <span
                className={`inline-block text-xs font-medium px-2 py-1 rounded-md mb-3 ${statusClass}`}
              >
                {ticket.status || "Open"}
              </span>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {ticket.message}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SupportCard;