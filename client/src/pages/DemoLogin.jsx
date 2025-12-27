import { useNavigate } from 'react-router-dom';
import { Layers, Play } from 'lucide-react';
import { enableDemoMode, demoUser } from '../utils/demoData';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const DemoLogin = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();

  const startDemo = () => {
    try {
      console.log('Starting demo mode...');
      
      // Enable demo mode
      enableDemoMode();
      console.log('Demo mode enabled');
      
      // Set auth state
      setUser(demoUser);
      console.log('User set:', demoUser);
      
      setToken('demo-token');
      console.log('Token set');
      
      // Show success message
      toast.success('Demo mode activated! No backend required.', {
        duration: 3000
      });
      
      // Navigate to demo dashboard
      console.log('Navigating to demo dashboard...');
      setTimeout(() => {
        navigate('/demo-dashboard');
      }, 500);
      
    } catch (error) {
      console.error('Error starting demo:', error);
      toast.error('Failed to start demo mode');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Layers className="w-12 h-12 text-primary-600" />
            <span className="text-3xl font-bold text-gray-900">SciCollab</span>
          </div>
          <p className="text-gray-600">Demo Presentation Mode</p>
        </div>

        {/* Demo Card */}
        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Presentation Demo
            </h2>
            <p className="text-gray-600">
              No backend or database connection required
            </p>
          </div>

          {/* Features List */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Demo Includes:</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Pre-loaded 3D models and sessions
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Sample annotations and chat messages
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Full UI functionality
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Mock collaboration data
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Works completely offline
              </li>
            </ul>
          </div>

          {/* Demo User Info */}
          <div className="bg-primary-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700 mb-2">
              <strong>Demo User:</strong>
            </p>
            <p className="text-sm text-gray-600">
              Name: Demo User<br />
              Email: demo@scicollab.com<br />
              Role: Owner/Editor
            </p>
          </div>

          {/* Start Demo Button */}
          <button
            onClick={startDemo}
            className="w-full py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold flex items-center justify-center space-x-2"
          >
            <Play className="w-5 h-5" />
            <span>Start Demo Presentation</span>
          </button>

          {/* Note */}
          <p className="text-xs text-gray-500 text-center mt-4">
            Perfect for presentations without internet or backend access
          </p>
        </div>

        {/* Back to Normal Login */}
        <div className="text-center mt-6">
          <a
            href="/login"
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            ← Back to normal login
          </a>
        </div>
      </div>
    </div>
  );
};

export default DemoLogin;
