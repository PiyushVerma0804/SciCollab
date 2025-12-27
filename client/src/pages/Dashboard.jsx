import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, Folder, Users, Calendar, Trash2, Key, Copy, Check } from 'lucide-react';
import Navbar from '../components/Navbar';
import CosmicBackground from '../components/CosmicBackground';
import { fileAPI, sessionAPI } from '../utils/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [files, setFiles] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showCreateSession, setShowCreateSession] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [sessionName, setSessionName] = useState('');
  const [inviteToken, setInviteToken] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(null);
  const [generatingInvite, setGeneratingInvite] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [filesRes, sessionsRes] = await Promise.all([
        fileAPI.getMyFiles(),
        sessionAPI.getMySessions()
      ]);
      
      const sessions = sessionsRes.data.data.sessions || [];
      setFiles(filesRes.data.data.files || []);
      setSessions(sessions);
      
      // Debug: Log user and session data
      console.log('Current User:', user);
      console.log('Sessions:', sessions);
      sessions.forEach(session => {
        const isOwner = session.owner === user?._id || session.owner?._id === user?._id;
        console.log(`Session "${session.name}" - Owner: ${session.owner?._id || session.owner}, User: ${user?._id}, Can Delete: ${isOwner}`);
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['.glb', '.gltf', '.obj', '.ply'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExt)) {
      toast.error(`File type not supported. Allowed: ${allowedTypes.join(', ')}`);
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('file', file);

      const response = await fileAPI.upload(formData, (progress) => {
        setUploadProgress(progress);
      });

      toast.success('File uploaded successfully!');
      setFiles([response.data.data.file, ...files]);
      setUploadProgress(0);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateSession = async () => {
    if (!selectedFile || !sessionName.trim()) {
      toast.error('Please select a file and enter a session name');
      return;
    }

    try {
      const response = await sessionAPI.create({
        name: sessionName,
        fileId: selectedFile._id,
        isPublic: false
      });

      toast.success('Session created successfully!');
      const newSession = response.data.data.session;
      setSessions([newSession, ...sessions]);
      setShowCreateSession(false);
      setSessionName('');
      setSelectedFile(null);
      
      navigate(`/session/${newSession._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create session');
      console.error(error);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      await fileAPI.delete(fileId);
      toast.success('File deleted');
      setFiles(files.filter(f => f._id !== fileId));
    } catch (error) {
      toast.error('Failed to delete file');
      console.error(error);
    }
  };

  const handleJoinSession = async () => {
    if (!inviteToken.trim()) {
      toast.error('Please enter an invitation token');
      return;
    }

    try {
      setIsJoining(true);
      
      // Extract token from URL if full URL is pasted
      let tokenToUse = inviteToken.trim();
      if (tokenToUse.includes('/join/')) {
        // Extract token from URL like: http://localhost:5173/join/abc123...
        tokenToUse = tokenToUse.split('/join/').pop();
      }
      
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/sessions/join/${tokenToUse}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const session = response.data.data.session;
      toast.success(`Joined session: ${session.name}`);
      navigate(`/session/${session._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid or expired invitation token');
      console.error(error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleGenerateInvite = async (sessionId) => {
    if (generatingInvite) return;
    
    try {
      setGeneratingInvite(true);
      const response = await axios.post(
        `${API_URL}/sessions/${sessionId}/invite`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      const inviteUrl = `${window.location.origin}/join/${response.data.data.token}`;
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(sessionId);
      toast.success('Invite link copied to clipboard!');
      setTimeout(() => setCopiedInvite(null), 2000);
    } catch (error) {
      toast.error('Failed to generate invitation');
      console.error(error);
    } finally {
      setGeneratingInvite(false);
    }
  };

  const handleDeleteSession = async (sessionId, sessionName) => {
    if (!confirm(`Are you sure you want to delete "${sessionName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await sessionAPI.delete(sessionId);
      setSessions(sessions.filter(s => s._id !== sessionId));
      toast.success('Session deleted successfully');
    } catch (error) {
      toast.error('Failed to delete session');
      console.error(error);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen cosmic-bg relative overflow-hidden">
        <CosmicBackground />
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)] relative z-10">
          <div className="w-16 h-16 border-4 border-cosmic-500 border-t-transparent rounded-full animate-spin shadow-cosmic"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg relative overflow-hidden">
      <CosmicBackground />
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 animate-slide-down">
          <h1 className="text-4xl font-display font-bold gradient-text-animated glow-text">Dashboard</h1>
          <p className="text-white/70 mt-2 text-lg">Manage your files and collaboration sessions</p>
        </div>

        {/* Upload Section */}
        <div className="card card-3d mb-8 animate-slide-up">
          <h2 className="text-xl font-display font-semibold text-white mb-4 flex items-center space-x-2">
            <Upload className="w-6 h-6 text-cosmic-400" />
            <span>Upload 3D Model</span>
          </h2>
          <div className="flex items-center space-x-4">
            <label className="btn btn-primary cursor-pointer flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>{isUploading ? 'Uploading...' : 'Choose File'}</span>
              <input
                type="file"
                accept=".glb,.gltf,.obj,.ply"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
            <span className="text-sm text-white/70">
              Supported: .glb, .gltf, .obj, .ply (Max 100MB)
            </span>
          </div>
          {isUploading && (
            <div className="mt-4">
              <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cosmic-500 to-cosmic-400 h-2 rounded-full transition-all duration-300 shadow-glow-sm"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-white/70 mt-1">{uploadProgress}%</p>
            </div>
          )}
        </div>

        {/* Join Session Section */}
        <div className="card card-3d mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-xl font-display font-semibold text-white mb-4 flex items-center space-x-2">
            <Key className="w-6 h-6 text-cosmic-400" />
            <span>Join Session via Invitation</span>
          </h2>
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Paste invitation token here..."
              value={inviteToken}
              onChange={(e) => setInviteToken(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleJoinSession()}
              className="flex-1 input"
              disabled={isJoining}
            />
            <button
              onClick={handleJoinSession}
              disabled={isJoining || !inviteToken.trim()}
              className="btn btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              <Key className="w-5 h-5" />
              <span>{isJoining ? 'Joining...' : 'Join Session'}</span>
            </button>
          </div>
          <p className="text-sm text-white/60 mt-2">
            Enter the invitation token you received to join a collaboration session
          </p>
        </div>

        {/* Sessions Section */}
        <div className="card card-3d mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-display font-semibold text-white flex items-center space-x-2">
              <Users className="w-6 h-6 text-cosmic-400" />
              <span>My Sessions</span>
            </h2>
            <button
              onClick={() => setShowCreateSession(!showCreateSession)}
              className="btn btn-primary flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>New Session</span>
            </button>
          </div>

          {showCreateSession && (
            <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10 animate-slide-down">
              <h3 className="font-display font-medium text-white mb-3">Create New Session</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Session name"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  className="input"
                />
                <select
                  value={selectedFile?._id || ''}
                  onChange={(e) => setSelectedFile(files.find(f => f._id === e.target.value))}
                  className="input"
                >
                  <option value="">Select a file</option>
                  {files.map((file) => (
                    <option key={file._id} value={file._id}>
                      {file.originalName} ({formatFileSize(file.size)})
                    </option>
                  ))}
                </select>
                <div className="flex space-x-2">
                  <button onClick={handleCreateSession} className="btn btn-primary">
                    Create Session
                  </button>
                  <button onClick={() => setShowCreateSession(false)} className="btn btn-secondary">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {sessions.length === 0 ? (
            <p className="text-white/50 text-center py-8">No sessions yet. Create one to get started!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map((session, index) => (
                <div
                  key={session._id}
                  className="p-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg hover:border-cosmic-500/50 hover:shadow-cosmic transition-all transform hover:scale-105 animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div 
                    onClick={() => navigate(`/session/${session._id}`)}
                    className="cursor-pointer mb-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-semibold text-white">{session.name}</h3>
                      {(session.owner === user?._id || session.owner?._id === user?._id) && (
                        <span className="text-xs bg-cosmic-500/30 text-cosmic-300 px-2 py-1 rounded border border-cosmic-500/50">Owner</span>
                      )}
                    </div>
                    <div className="space-y-1 text-sm text-white/70">
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-cosmic-400" />
                        <span>{session.participants?.length || 0} participants</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-cosmic-400" />
                        <span>{formatDate(session.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenerateInvite(session._id);
                      }}
                      disabled={generatingInvite}
                      className="flex-1 mt-2 px-3 py-2 bg-cosmic-500/20 text-cosmic-300 rounded-lg hover:bg-cosmic-500/30 transition-all flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed border border-cosmic-500/30"
                    >
                      {copiedInvite === session._id ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied!</span>
                        </>
                      ) : generatingInvite ? (
                        <>
                          <div className="w-4 h-4 border-2 border-cosmic-400 border-t-transparent rounded-full animate-spin"></div>
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Invite</span>
                        </>
                      )}
                    </button>
                    {(session.owner === user?._id || session.owner?._id === user?._id || session.owner?.toString() === user?._id) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(session._id, session.name);
                        }}
                        className="mt-2 px-3 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-all flex items-center justify-center space-x-2 text-sm border border-red-500/30"
                        title="Delete session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Files Section */}
        <div className="card card-3d animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-xl font-display font-semibold text-white mb-4 flex items-center space-x-2">
            <Folder className="w-6 h-6 text-cosmic-400" />
            <span>My Files</span>
          </h2>
          {files.length === 0 ? (
            <p className="text-white/50 text-center py-8">No files uploaded yet</p>
          ) : (
            <div className="space-y-2">
              {files.map((file, index) => (
                <div
                  key={file._id}
                  className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-cosmic-500/50 transition-all animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Folder className="w-8 h-8 text-cosmic-400" />
                      <div className="absolute inset-0 blur-lg bg-cosmic-500 opacity-30"></div>
                    </div>
                    <div>
                      <p className="font-medium text-white">{file.originalName}</p>
                      <p className="text-sm text-white/60">
                        {formatFileSize(file.size)} • {formatDate(file.createdAt)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteFile(file._id)}
                    className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-all border border-transparent hover:border-red-500/30"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
