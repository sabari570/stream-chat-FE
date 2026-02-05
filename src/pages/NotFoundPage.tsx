import React from "react";
import { Link } from "react-router-dom";
import Card from "../components/common/Card";

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <Card className="w-full max-w-lg text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-800 text-cyan-400 text-2xl font-semibold mb-4">
          404
        </div>
        <h1 className="text-2xl font-semibold text-slate-100">
          Page not found
        </h1>
        <p className="text-sm text-slate-400 mt-2">
          The page you are looking for doesn’t exist or has been moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-cyan-500 text-slate-950 rounded-xl text-sm hover:bg-cyan-400 transition shadow-[0_8px_20px_-12px_rgba(34,211,238,0.6)]"
          >
            Go to dashboard
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default NotFoundPage;
