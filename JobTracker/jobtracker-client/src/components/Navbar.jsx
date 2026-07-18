import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path
      ? 'bg-blue-700 px-4 py-2 rounded-lg font-medium'
      : 'hover:bg-blue-700 px-4 py-2 rounded-lg transition';

  return (
    <nav className="bg-blue-600 text-white px-6 py-3
      flex justify-between items-center shadow-lg">
      <Link to="/dashboard">
        <h1 className="text-xl font-bold">🎯 JobTracker AI</h1>
      </Link>
      {user && (
        <div className="flex gap-2 items-center">
          <Link to="/dashboard" className={isActive('/dashboard')}>
            📊 Dashboard
          </Link>
          <Link to="/applications"
            className={isActive('/applications')}>
            📋 Applications
          </Link>
          <div className="ml-4 flex items-center gap-3
            border-l border-blue-500 pl-4">
            <span className="text-sm text-blue-200">
              👤 {user.fullName}
            </span>
            <button onClick={logout}
              className="bg-white text-blue-600 px-3 py-1
              rounded-lg text-sm font-medium
              hover:bg-gray-100 transition">
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
export default Navbar;