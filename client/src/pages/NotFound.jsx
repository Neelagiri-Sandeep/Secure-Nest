import { Link } from "react-router-dom";
import { FiCompass } from "react-icons/fi";

const NotFound = () => {
  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-6">
          <FiCompass className="text-emerald-400" size={28} />
        </div>
        <h1 className="text-5xl font-bold text-white mb-2">404</h1>
        <p className="text-slate-400 text-sm mb-8">
          The page you're looking for doesn't exist or may have been moved.
        </p>

        <Link
          to="/dashboard"
          className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;