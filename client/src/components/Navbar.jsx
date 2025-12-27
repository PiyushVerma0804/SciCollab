import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, Layers } from 'lucide-react';
import useAuthStore from '../store/authStore';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/5 backdrop-blur-xl border-b border-white/10 shadow-cosmic sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-3 group">
            <div className="relative">
              <Layers className="w-8 h-8 text-cosmic-400 group-hover:text-cosmic-300 transition-colors" />
              <div className="absolute inset-0 blur-lg bg-cosmic-500 opacity-0 group-hover:opacity-50 transition-opacity"></div>
            </div>
            <span className="text-xl font-display font-bold gradient-text-animated">SciCollab</span>
          </Link>

          {/* User menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-white/5 rounded-lg border border-white/10">
              <User className="w-5 h-5 text-cosmic-400" />
              <span className="font-medium text-white">{user?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-sm bg-red-500/20 text-red-300 hover:bg-red-500/30 rounded-lg transition-all border border-red-500/30 hover:border-red-500/50 transform hover:scale-105"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
