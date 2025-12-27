import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FileText, Users, PlusCircle, Eye, Calendar, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import { demoFiles, demoSessions, disableDemoMode } from '../utils/demoData';

const DemoDashboard = () => {
  const { user, logout } = useAuthStore();
  const [files] = useState(demoFiles);
  const [sessions] = useState(demoSessions);

  const handleLogout = () => {
    disableDemoMode();
    logout();
    toast.success('Logged out of demo mode');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleUpload = () => {
    toast.success('Demo Mode: File upload simulated successfully!', {
      duration: 2000,
      icon: '📁'
    });
  };

  const handleCreateSession = () => {
    toast.success('Demo Mode: Session creation simulated!', {
      duration: 2000,
      icon: '✨'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Demo Mode Banner */}
      <div className="bg-yellow-500 text-white py-2 px-4 text-center text-sm font-medium">
        🎭 DEMO MODE ACTIVE - No backend connection required | Perfect for presentations!
      </div>

      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">SciCollab</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user?.name} ({user?.email})
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Exit Demo</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Manage your 3D models and collaboration sessions</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <Upload className="w-5 h-5 text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Upload 3D Model</h2>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-2">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-gray-500">
                Supports: .glb, .gltf, .obj, .ply (max 100MB)
              </p>
              <button
                onClick={handleUpload}
                className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Simulate Upload
              </button>
            </div>
          </div>

          {/* Create Session */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <PlusCircle className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Create Session</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Brain Scan Review"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  defaultValue="Demo Presentation Session"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option>brain-scan.glb</option>
                  <option>molecular-structure.gltf</option>
                  <option>heart-model.obj</option>
                </select>
              </div>
              
              <button
                onClick={handleCreateSession}
                className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Create Session
              </button>
            </div>
          </div>
        </div>

        {/* Files Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Your Files</h2>
            <span className="text-sm text-gray-500">{files.length} files</span>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            {files.map((file) => (
              <div
                key={file._id}
                className="border border-gray-200 rounded-lg p-4 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-xs text-gray-500">{formatFileSize(file.size)}</span>
                </div>
                
                <h3 className="font-medium text-gray-900 mb-1 truncate">
                  {file.originalName}
                </h3>
                
                <p className="text-xs text-gray-500 mb-3">
                  <Calendar className="w-3 h-3 inline mr-1" />
                  {formatDate(file.uploadDate)}
                </p>
                
                <div className="flex space-x-2">
                  <button className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors">
                    View
                  </button>
                  <button className="flex-1 px-3 py-1.5 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200 transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sessions Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Your Sessions</h2>
            <span className="text-sm text-gray-500">{sessions.length} active</span>
          </div>
          
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session._id}
                className="border border-gray-200 rounded-lg p-4 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{session.name}</h3>
                      {session.isPublic && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                          Public
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      File: {session.fileName}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>
                        <Users className="w-3 h-3 inline mr-1" />
                        {session.participants.length} participants
                      </span>
                      <span>
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {formatDate(session.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  <Link
                    to={`/demo-session/${session._id}`}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Open</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoDashboard;
