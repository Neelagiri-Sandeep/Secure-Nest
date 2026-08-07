// ==================================================
// src/components/auth/AuthLayout.jsx
// ==================================================
import { FiShield } from "react-icons/fi";

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex items-center justify-center px-4 py-10 overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-2 rounded-lg">
            <FiShield className="text-emerald-400" size={24} />
          </div>
          <span className="text-white text-xl font-semibold tracking-tight">
            Secure Nest
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            {subtitle && (
              <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
            )}
          </div>
          {children}
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          &copy; {new Date().getFullYear()} Secure Nest. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;