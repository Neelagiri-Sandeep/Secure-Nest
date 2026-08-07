import { FiFileText, FiEdit2, FiTrash2, FiEye } from "react-icons/fi";
import { useState } from "react";
import { FiX } from "react-icons/fi";

const NoteCard = ({ note, onEdit, onDelete }) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const previewText =
    note.content.length > 90
      ? `${note.content.slice(0, 90)}...`
      : note.content;

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <FiFileText size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {note.title}
              </p>
              <p className="text-xs text-slate-400">
                Updated {new Date(note.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          {note.category && (
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md shrink-0">
              {note.category}
            </span>
          )}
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

      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 truncate">
                {note.title}
              </h2>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="text-slate-400 hover:text-slate-600 shrink-0"
              >
                <FiX size={20} />
              </button>
            </div>
            <div className="p-6">
              {note.category && (
                <span className="inline-block text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md mb-3">
                  {note.category}
                </span>
              )}
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {note.content}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NoteCard;