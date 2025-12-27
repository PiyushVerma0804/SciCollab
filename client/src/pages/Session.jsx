import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MessageSquare, 
  Users, 
  Tag, 
  Send, 
  Download,
  ArrowLeft,
  Camera,
  Save,
  UserPlus,
  Share2,
  Trash2,
  X
} from 'lucide-react';
import Viewer3D from '../components/Viewer3D';
import ViewerControls from '../components/ViewerControls';
import ShapeCreator from '../components/ShapeCreator';
import InviteModal from '../components/InviteModal';
import SessionNotes from '../components/SessionNotes';
import useSessionStore from '../store/sessionStore';
import useAuthStore from '../store/authStore';
import { sessionAPI, fileAPI, annotationAPI } from '../utils/api';
import { 
  initSocket, 
  joinSession, 
  leaveSession,
  sendCameraMove,
  addAnnotation,
  sendChatMessage,
  saveSession,
  onSocketEvent,
  offSocketEvent
} from '../utils/socket';
import toast from 'react-hot-toast';
import * as THREE from 'three';

const Session = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  const {
    currentSession,
    annotations,
    chatMessages,
    activeUsers,
    setCurrentSession,
    setAnnotations,
    addAnnotation: addAnnotationToStore,
    addChatMessage,
    setActiveUsers,
    addActiveUser,
    removeActiveUser,
    resetSession
  } = useSessionStore();

  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showParticipants, setShowParticipants] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [annotationMode, setAnnotationMode] = useState(false);
  const [annotationText, setAnnotationText] = useState('');
  const [annotationColor, setAnnotationColor] = useState('#ff0000');
  const [pendingAnnotationCoords, setPendingAnnotationCoords] = useState(null);
  const [externalCamera, setExternalCamera] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  
  // Viewer controls state
  const [transformMode, setTransformMode] = useState(null);
  const [measurementMode, setMeasurementMode] = useState(null);
  const [layers, setLayers] = useState({ models: true, annotations: true, grid: true });
  const [shapes, setShapes] = useState([]);
  const [selectedShape, setSelectedShape] = useState(null);
  const [material, setMaterial] = useState({
    color: '#ffffff',
    opacity: 1,
    metalness: 0.5,
    roughness: 0.5
  });
  const [lighting, setLighting] = useState({
    ambient: 0.5,
    directional: 1,
    point: 0.5
  });
  
  const chatEndRef = useRef(null);
  const viewerRef = useRef(null);

  useEffect(() => {
    loadSession();
    
    // Initialize socket
    const socket = initSocket(token);
    
    if (socket) {
      // Join session
      joinSession(sessionId);
      
      // Socket event listeners
      onSocketEvent('sessionJoined', handleSessionJoined);
      onSocketEvent('annotationCreated', handleAnnotationCreated);
      onSocketEvent('cameraMove', handleCameraMove);
      onSocketEvent('chatMessage', handleChatMessage);
      onSocketEvent('userJoined', handleUserJoined);
      onSocketEvent('userLeft', handleUserLeft);
      onSocketEvent('error', handleSocketError);
    }

    // Keyboard shortcuts for transform controls
    const handleKeyPress = (e) => {
      // Don't trigger if typing in input fields
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      switch(e.key.toLowerCase()) {
        case 'g':
          handleTransformModeChange('translate');
          break;
        case 'r':
          handleTransformModeChange('rotate');
          break;
        case 's':
          handleTransformModeChange('scale');
          break;
        case 'escape':
          setTransformMode(null);
          setMeasurementMode(null);
          toast.success('Mode cleared');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      leaveSession(sessionId);
      offSocketEvent('sessionJoined');
      offSocketEvent('annotationCreated');
      offSocketEvent('cameraMove');
      offSocketEvent('chatMessage');
      offSocketEvent('userJoined');
      offSocketEvent('userLeft');
      offSocketEvent('error');
      window.removeEventListener('keydown', handleKeyPress);
      resetSession();
    };
  }, [sessionId, token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const loadSession = async () => {
    try {
      setIsLoading(true);
      const response = await sessionAPI.getById(sessionId);
      const session = response.data.data.session;
      
      setCurrentSession(session);
      
      // Load file with proper URL and auth token
      const url = `${fileAPI.getStreamUrl(session.fileId)}?token=${token}`;
      setFileUrl(url);
      
      // Get file metadata to determine type
      const fileMetadata = await fileAPI.getMetadata(session.fileId);
      setFileType(fileMetadata.data.data.file.fileType);
      
      // Load annotations
      const annotationsRes = await sessionAPI.getAnnotations(sessionId);
      setAnnotations(annotationsRes.data.data.annotations || []);
      
      console.log('Session loaded:', {
        sessionId,
        fileUrl: url,
        fileType: fileMetadata.data.data.file.fileType
      });
    } catch (error) {
      toast.error('Failed to load session');
      console.error('Load session error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSessionJoined = (data) => {
    console.log('Session joined:', data);
    setAnnotations(data.annotations || []);
    setActiveUsers(data.activeUsers || []);
  };

  const handleAnnotationCreated = (data) => {
    console.log('Annotation created:', data);
    addAnnotationToStore(data.annotation);
    toast.success('Annotation added');
  };

  const handleCameraMove = (data) => {
    if (data.userId !== user._id.toString()) {
      setExternalCamera(data.camera);
    }
  };

  const handleChatMessage = (data) => {
    addChatMessage(data);
  };

  const handleUserJoined = (data) => {
    addActiveUser(data.userId);
    toast.success(`${data.user.name} joined the session`);
  };

  const handleUserLeft = (data) => {
    removeActiveUser(data.userId);
  };

  const handleSocketError = (data) => {
    toast.error(data.message || 'Socket error');
  };

  const handleCameraChange = (cameraData) => {
    sendCameraMove(sessionId, cameraData);
  };

  const handleCanvasClick = (coords) => {
    if (!annotationMode) return;
    
    // Convert 2D screen coordinates to 3D world coordinates using raycasting
    setPendingAnnotationCoords({
      x: Math.random() * 2 - 1, // Placeholder - proper raycasting needed
      y: Math.random() * 2 - 1,
      z: Math.random() * 2 - 1
    });
  };

  const handleAddAnnotation = () => {
    if (!pendingAnnotationCoords) {
      toast.error('Please click on the 3D model first');
      return;
    }

    if (!annotationText.trim()) {
      toast.error('Please enter annotation text');
      return;
    }

    addAnnotation(
      sessionId,
      pendingAnnotationCoords,
      annotationText,
      annotationColor,
      'point'
    );

    // Reset
    setAnnotationText('');
    setPendingAnnotationCoords(null);
    setAnnotationMode(false);
  };

  // Viewer controls handlers
  const handleTransformModeChange = (mode) => {
    setTransformMode(transformMode === mode ? null : mode);
    toast.success(`Transform mode: ${mode || 'None'}`);
  };

  const handleMaterialChange = (newMaterial) => {
    setMaterial(newMaterial);
    if (selectedShape && viewerRef.current?.updateShapeMaterial) {
      viewerRef.current.updateShapeMaterial(selectedShape, newMaterial);
    }
  };

  const handleMeasurementStart = (mode) => {
    setMeasurementMode(measurementMode === mode ? null : mode);
    toast.success(`Measurement mode: ${mode || 'None'}`);
  };

  const handleLightingChange = (newLighting) => {
    setLighting(newLighting);
    if (viewerRef.current?.updateLighting) {
      viewerRef.current.updateLighting(newLighting);
    }
  };

  const handleLayerToggle = (layer, visible) => {
    setLayers(prev => ({ ...prev, [layer]: visible }));
  };

  const handleResetCamera = () => {
    if (viewerRef.current && viewerRef.current.resetCamera) {
      viewerRef.current.resetCamera();
      toast.success('Camera reset');
    }
  };

  const handleCreateShape = (shapeData) => {
    const newShape = {
      id: `shape-${Date.now()}`,
      ...shapeData,
      createdBy: user._id,
      createdAt: new Date()
    };
    setShapes(prev => [...prev, newShape]);
    toast.success('Shape added to scene');
  };

  const handleDeleteShape = (shapeId) => {
    setShapes(prev => prev.filter(s => s.id !== shapeId));
    if (selectedShape === shapeId) {
      setSelectedShape(null);
    }
    toast.success('Shape deleted');
  };

  const handleDeleteAnnotation = async (annotationId) => {
    if (!confirm('Delete this annotation?')) return;
    
    try {
      await annotationAPI.delete(annotationId);
      setAnnotations(annotations.filter(a => a._id !== annotationId));
      toast.success('Annotation deleted');
    } catch (error) {
      toast.error('Failed to delete annotation');
      console.error(error);
    }
  };

  const handleDeleteSession = async () => {
    if (!confirm('Are you sure you want to delete this session? This action cannot be undone.')) return;
    
    try {
      await sessionAPI.delete(sessionId);
      toast.success('Session deleted');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to delete session');
      console.error(error);
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    
    sendChatMessage(sessionId, chatInput);
    setChatInput('');
  };

  const handleSaveSession = () => {
    // Save current camera state
    saveSession(sessionId, externalCamera);
    toast.success('Session saved');
  };

  const handleDownloadSnapshot = () => {
    // Capture canvas as image
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentSession?.name || 'session'}-snapshot.png`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Snapshot downloaded');
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-dark-bg-primary">
      {/* Invite Modal */}
      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        sessionId={sessionId}
        sessionName={currentSession?.name || 'Session'}
      />
      
      {/* Header */}
      <div className="bg-dark-surface-primary/95 backdrop-blur-xl border-b border-dark-border-default px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-lg bg-dark-surface-tertiary hover:bg-dark-surface-tertiary/80 text-dark-text-secondary hover:text-white transition-all duration-200"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-dark-text-primary tracking-tight">{currentSession?.name}</h1>
            <div className="flex items-center space-x-3 mt-1">
              <span className="inline-flex items-center text-xs font-medium text-dark-text-tertiary">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                {activeUsers.length} active
              </span>
              <span className="text-dark-text-muted">•</span>
              <span className="text-xs font-medium text-dark-text-tertiary">
                {annotations.length} annotations
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Primary Actions */}
          <div className="flex items-center gap-2 pr-2 border-r border-dark-border-subtle">
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition-all duration-200 flex items-center space-x-2 shadow-lg shadow-green-600/20 font-medium"
              title="Invite Collaborators"
            >
              <UserPlus className="w-4 h-4" />
              <span className="text-sm">Invite</span>
            </button>
            <button
              onClick={() => setAnnotationMode(!annotationMode)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 font-medium ${
                annotationMode 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
              title="Toggle Annotation Mode"
            >
              <Tag className="w-4 h-4" />
              <span className="text-sm">Annotate</span>
            </button>
          </div>
          
          {/* Secondary Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveSession}
              className="p-2 bg-dark-surface-tertiary text-dark-text-secondary rounded-lg hover:bg-dark-surface-tertiary/80 hover:text-white transition-all duration-200"
              title="Save Session"
            >
              <Save className="w-5 h-5" />
            </button>
            <button
              onClick={handleDownloadSnapshot}
              className="p-2 bg-dark-surface-tertiary text-dark-text-secondary rounded-lg hover:bg-dark-surface-tertiary/80 hover:text-white transition-all duration-200"
              title="Download Snapshot"
            >
              <Download className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowParticipants(!showParticipants)}
              className="p-2 bg-dark-surface-tertiary text-dark-text-secondary rounded-lg hover:bg-dark-surface-tertiary/80 hover:text-white transition-all duration-200 relative"
              title="View Participants"
            >
              <Users className="w-5 h-5" />
              {activeUsers.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-cosmic-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {activeUsers.length}
                </span>
              )}
            </button>
            {currentSession?.owner === user._id && (
              <button
                onClick={handleDeleteSession}
                className="p-2 bg-red-600/10 text-red-400 rounded-lg hover:bg-red-600 hover:text-white transition-all duration-200"
                title="Delete Session"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* 3D Viewer */}
        <div className="flex-1 relative">
          {fileUrl && fileType && (
            <>
              <Viewer3D
                ref={viewerRef}
                url={fileUrl}
                fileType={fileType}
                annotations={annotations}
                onCameraChange={handleCameraChange}
                onCanvasClick={handleCanvasClick}
                externalCamera={externalCamera}
                enableInteraction={true}
                sessionId={sessionId}
                userId={user._id}
                shapes={shapes}
                selectedShape={selectedShape}
                material={material}
                lighting={lighting}
                onTransformModeChange={handleTransformModeChange}
                onMeasurementStart={handleMeasurementStart}
                measurementMode={measurementMode}
                transformMode={transformMode}
                layers={layers}
              />
              
              {/* Viewer Controls */}
              <ViewerControls
                onTransformModeChange={handleTransformModeChange}
                onMaterialChange={handleMaterialChange}
                onMeasurementStart={handleMeasurementStart}
                onLightingChange={handleLightingChange}
                onLayerToggle={handleLayerToggle}
                onResetCamera={handleResetCamera}
                transformMode={transformMode}
                measurementMode={measurementMode}
                layers={layers}
                material={material}
                lighting={lighting}
              />

              {/* Shape Creator */}
              <div className="absolute top-4 left-4 z-10">
                <ShapeCreator onCreateShape={handleCreateShape} />
              </div>
            </>
          )}
          
          {annotationMode && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 max-w-md bg-gradient-to-r from-yellow-500 to-orange-500 text-white p-4 rounded-xl z-20 shadow-2xl border border-yellow-400/30 backdrop-blur-sm">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-lg">Annotation Mode Active</p>
                  <p className="text-sm text-white/90 mt-1">Click on the 3D model to place an annotation marker</p>
                </div>
              </div>
            </div>
          )}

          {pendingAnnotationCoords && (
            <div className="absolute bottom-4 left-4 right-4 max-w-md bg-dark-surface-primary/95 backdrop-blur-xl p-5 rounded-xl border border-dark-border-default shadow-2xl">
              <h3 className="text-dark-text-primary font-bold text-lg mb-4">Add Annotation</h3>
              <input
                type="text"
                placeholder="Enter annotation text..."
                value={annotationText}
                onChange={(e) => setAnnotationText(e.target.value)}
                className="w-full px-4 py-3 bg-dark-surface-tertiary text-dark-text-primary placeholder-dark-text-muted rounded-lg mb-4 border border-dark-border-subtle focus:border-cosmic-500 focus:ring-2 focus:ring-cosmic-500/20 focus:outline-none transition-all"
              />
              <div className="flex items-center space-x-3 mb-4">
                <label className="text-dark-text-secondary text-sm font-medium">Color:</label>
                <input
                  type="color"
                  value={annotationColor}
                  onChange={(e) => setAnnotationColor(e.target.value)}
                  className="w-12 h-12 rounded-lg cursor-pointer border-2 border-dark-border-default"
                />
                <span className="text-sm font-mono text-dark-text-tertiary">{annotationColor}</span>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleAddAnnotation}
                  className="flex-1 px-5 py-3 bg-gradient-to-r from-cosmic-600 to-cosmic-500 text-white rounded-lg hover:from-cosmic-700 hover:to-cosmic-600 transition-all duration-200 font-medium shadow-lg shadow-cosmic-600/30"
                >
                  Add Annotation
                </button>
                <button
                  onClick={() => {
                    setPendingAnnotationCoords(null);
                    setAnnotationMode(false);
                  }}
                  className="px-5 py-3 bg-dark-surface-tertiary text-dark-text-secondary rounded-lg hover:bg-dark-surface-tertiary/80 hover:text-white transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-dark-surface-primary/95 backdrop-blur-xl border-l border-dark-border-default flex flex-col shadow-2xl">
          {/* Tabs */}
          <div className="flex border-b border-dark-border-subtle bg-dark-surface-secondary/50">
            <button
              onClick={() => { setShowChat(true); setShowAnnotations(false); setShowParticipants(false); }}
              className={`flex-1 px-4 py-3.5 text-sm font-medium transition-all duration-200 relative ${
                showChat 
                  ? 'bg-dark-surface-tertiary text-dark-text-primary shadow-inner' 
                  : 'text-dark-text-tertiary hover:text-dark-text-primary hover:bg-dark-surface-secondary/30'
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Chat
              {showChat && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cosmic-600"></div>}
            </button>
            <button
              onClick={() => { setShowChat(false); setShowAnnotations(true); setShowParticipants(false); }}
              className={`flex-1 px-4 py-3.5 text-sm font-medium transition-all duration-200 relative ${
                showAnnotations 
                  ? 'bg-dark-surface-tertiary text-dark-text-primary shadow-inner' 
                  : 'text-dark-text-tertiary hover:text-dark-text-primary hover:bg-dark-surface-secondary/30'
              }`}
            >
              <Tag className="w-4 h-4 inline mr-2" />
              Annotations
              {showAnnotations && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cosmic-600"></div>}
            </button>
            <button
              onClick={() => { setShowChat(false); setShowAnnotations(false); setShowParticipants(true); }}
              className={`flex-1 px-4 py-3.5 text-sm font-medium transition-all duration-200 relative ${
                showParticipants 
                  ? 'bg-dark-surface-tertiary text-dark-text-primary shadow-inner' 
                  : 'text-dark-text-tertiary hover:text-dark-text-primary hover:bg-dark-surface-secondary/30'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Notes
              {showParticipants && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cosmic-600"></div>}
            </button>
          </div>

          {/* Content */}
          {showParticipants ? (
            <SessionNotes sessionId={sessionId} />
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4">
                {showChat && (
                  <div className="space-y-3">
                  {chatMessages.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageSquare className="w-12 h-12 text-dark-text-muted mx-auto mb-3 opacity-50" />
                      <p className="text-dark-text-tertiary text-sm">No messages yet</p>
                      <p className="text-dark-text-muted text-xs mt-1">Start the conversation</p>
                    </div>
                  ) : (
                    chatMessages.map((msg, idx) => (
                      <div key={idx} className="bg-dark-surface-secondary/50 rounded-lg p-3 hover:bg-dark-surface-secondary/70 transition-colors">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-semibold text-dark-text-primary text-sm">
                            {msg.user?.name || 'Unknown'}
                          </span>
                          <span className="text-xs text-dark-text-muted">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-dark-text-secondary text-sm leading-relaxed">{msg.message}</p>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                  </div>
                )}

                {showAnnotations && (
                  <div className="space-y-3">
                    {annotations.length === 0 ? (
                      <div className="text-center py-12">
                        <Tag className="w-12 h-12 text-dark-text-muted mx-auto mb-3 opacity-50" />
                        <p className="text-dark-text-tertiary text-sm">No annotations yet</p>
                        <p className="text-dark-text-muted text-xs mt-1">Add annotations to the model</p>
                      </div>
                    ) : (
                      annotations.map((annotation) => (
                        <div key={annotation._id} className="bg-dark-surface-secondary/50 rounded-lg p-3 group relative hover:bg-dark-surface-secondary/70 transition-all border border-dark-border-subtle hover:border-dark-border-default">
                          <div className="flex items-start space-x-3">
                            <div
                              className="w-5 h-5 rounded-full mt-0.5 ring-2 ring-dark-border-default flex-shrink-0"
                              style={{ backgroundColor: annotation.color }}
                            ></div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-dark-text-primary text-sm">
                                {annotation.userId?.name || 'Unknown'}
                              </p>
                              <p className="text-dark-text-secondary text-sm mt-1.5 leading-relaxed">{annotation.text}</p>
                              <p className="text-xs text-dark-text-muted mt-2">
                                {new Date(annotation.createdAt).toLocaleString()}
                              </p>
                            </div>
                            {(annotation.userId?._id === user._id || currentSession?.owner === user._id) && (
                              <button
                                onClick={() => handleDeleteAnnotation(annotation._id)}
                                className="opacity-0 group-hover:opacity-100 transition-all p-1.5 hover:bg-red-600/20 hover:text-red-400 rounded-lg flex-shrink-0"
                                title="Delete annotation"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Chat input */}
              {showChat && (
                <div className="p-4 border-t border-dark-border-subtle bg-dark-surface-secondary/30">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendChat()}
                      className="flex-1 px-4 py-3 bg-dark-surface-tertiary text-dark-text-primary placeholder-dark-text-muted rounded-lg border border-dark-border-subtle focus:border-cosmic-500 focus:ring-2 focus:ring-cosmic-500/20 focus:outline-none transition-all"
                    />
                    <button
                      onClick={handleSendChat}
                      className="px-4 py-3 bg-gradient-to-r from-cosmic-600 to-cosmic-500 text-white rounded-lg hover:from-cosmic-700 hover:to-cosmic-600 transition-all duration-200 shadow-lg shadow-cosmic-600/20"
                      title="Send Message"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Session;
