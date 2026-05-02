import { Link } from 'react-router-dom';
import { Home, Zap } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
    <div className="text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
        <Zap size={30} className="text-white" />
      </div>
      <h1 className="text-8xl font-extrabold text-gradient mb-2">404</h1>
      <h2 className="text-2xl font-bold text-slate-900 mb-3">Page Not Found</h2>
      <p className="text-slate-500 mb-8 max-w-sm mx-auto">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary px-8 py-3">
        <Home size={18} />
        Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
