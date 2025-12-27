import { useRef, useEffect, useState, Suspense, forwardRef } from 'react';
import { Canvas, useThree, useLoader } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html, useProgress } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import * as THREE from 'three';
import { Edit3, Palette, Trash2 } from 'lucide-react';
import Shape3D from './Shape3D.jsx';
import { getSocket, sendDrawStroke, sendDrawEnd, clearDrawings as clearDrawingsSocket, onSocketEvent, offSocketEvent } from '../utils/socket';

// Loading component
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="text-white text-center">
        <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg">{progress.toFixed(0)}% loaded</p>
      </div>
    </Html>
  );
}

// Model component
function Model({ url, fileType, onAnnotationClick }) {
  const meshRef = useRef();
  const [model, setModel] = useState(null);

  useEffect(() => {
    let loader;
    
    // Extract token from URL if present
    const urlObj = new URL(url, window.location.origin);
    const token = urlObj.searchParams.get('token');
    
    // Setup loader with authentication
    const loadWithAuth = (loaderInstance, onLoad, onProgress, onError) => {
      // For authenticated requests, we need to fetch the file first
      if (token) {
        // Get the base URL without query params
        const baseUrl = url.split('?')[0];
        
        fetch(baseUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          credentials: 'include'
        })
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.blob();
        })
        .then(blob => {
          const blobUrl = URL.createObjectURL(blob);
          loaderInstance.load(blobUrl, 
            (result) => {
              URL.revokeObjectURL(blobUrl);
              onLoad(result);
            }, 
            onProgress, 
            (error) => {
              URL.revokeObjectURL(blobUrl);
              onError(error);
            }
          );
        })
        .catch(error => {
          console.error('Error fetching model:', error);
          onError(error);
        });
      } else {
        loaderInstance.load(url, onLoad, onProgress, onError);
      }
    };
    
    if (fileType === 'glb' || fileType === 'gltf') {
      loader = new GLTFLoader();
      loadWithAuth(
        loader,
        (gltf) => {
          setModel(gltf.scene);
          console.log('Model loaded successfully');
        },
        (progress) => {
          console.log((progress.loaded / progress.total) * 100 + '% loaded');
        },
        (error) => {
          console.error('Error loading model:', error);
        }
      );
    } else if (fileType === 'obj') {
      loader = new OBJLoader();
      loadWithAuth(
        loader,
        (obj) => {
          setModel(obj);
          console.log('Model loaded successfully');
        },
        (progress) => {
          console.log((progress.loaded / progress.total) * 100 + '% loaded');
        },
        (error) => {
          console.error('Error loading model:', error);
        }
      );
    } else if (fileType === 'ply') {
      loader = new PLYLoader();
      loadWithAuth(
        loader,
        (geometry) => {
          const material = new THREE.MeshStandardMaterial({ color: 0x888888 });
          const mesh = new THREE.Mesh(geometry, material);
          geometry.computeVertexNormals();
          setModel(mesh);
          console.log('Model loaded successfully');
        },
        (progress) => {
          console.log((progress.loaded / progress.total) * 100 + '% loaded');
        },
        (error) => {
          console.error('Error loading model:', error);
        }
      );
    }
  }, [url, fileType]);

  if (!model) return null;

  return <primitive ref={meshRef} object={model} />;
}

// Annotation marker component
function AnnotationMarker({ annotation, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={[annotation.coords.x, annotation.coords.y, annotation.coords.z]}>
      <mesh
        onClick={() => onClick && onClick(annotation)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial 
          color={annotation.color || '#ff0000'} 
          emissive={annotation.color || '#ff0000'}
          emissiveIntensity={hovered ? 0.5 : 0.2}
        />
      </mesh>
      {hovered && annotation.text && (
        <Html distanceFactor={10}>
          <div className="bg-black bg-opacity-80 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap">
            <p className="font-semibold">{annotation.userId?.name || 'Unknown'}</p>
            <p>{annotation.text}</p>
          </div>
        </Html>
      )}
    </group>
  );
}

// Camera controller component
function CameraController({ onCameraChange, externalCamera, disabled = false }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const lastUpdateTime = useRef(Date.now());

  useEffect(() => {
    if (externalCamera && controlsRef.current) {
      camera.position.set(
        externalCamera.position.x,
        externalCamera.position.y,
        externalCamera.position.z
      );
      
      controlsRef.current.target.set(
        externalCamera.target.x,
        externalCamera.target.y,
        externalCamera.target.z
      );
      
      controlsRef.current.update();
    }
  }, [externalCamera, camera]);

  const handleChange = () => {
    const now = Date.now();
    if (now - lastUpdateTime.current > 100) { // Throttle to 10fps
      lastUpdateTime.current = now;
      
      if (onCameraChange && controlsRef.current) {
        const cameraData = {
          position: {
            x: camera.position.x,
            y: camera.position.y,
            z: camera.position.z
          },
          target: {
            x: controlsRef.current.target.x,
            y: controlsRef.current.target.y,
            z: controlsRef.current.target.z
          }
        };
        onCameraChange(cameraData);
      }
    }
  };

  return (
    <OrbitControls
      ref={controlsRef}
      onChange={handleChange}
      enableDamping
      dampingFactor={0.05}
      minDistance={1}
      maxDistance={100}
      enabled={!disabled}
    />
  );
}

// Main Viewer3D component
const Viewer3D = forwardRef(({
  url,
  fileType,
  onCanvasClick,
  onAnnotationClick,
  onCameraChange,
  externalCamera,
  enableInteraction = true,
  sessionId,
  userId,
  shapes = [],
  selectedShape,
  material,
  lighting,
  onTransformModeChange,
  onMeasurementStart,
  measurementMode,
  transformMode,
  layers,
  annotations = []
}, ref) => {
  const canvasRef = useRef();
  const drawCanvasRef = useRef();
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawColor, setDrawColor] = useState('#ff0000');
  const [showDrawControls, setShowDrawControls] = useState(false);

  // Drawing functions - Local drawing
  useEffect(() => {
    if (!drawCanvasRef.current || !sessionId) return;

    const canvas = drawCanvasRef.current;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let last = { x: 0, y: 0 };
    let path = [];
    let emitTimer = null;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const start = (e) => {
      if (!isDrawing) return;
      drawing = true;
      const rect = canvas.getBoundingClientRect();
      last = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      path = [last];
    };

    const move = (e) => {
      if (!drawing || !isDrawing) return;
      
      const rect = canvas.getBoundingClientRect();
      const current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };

      ctx.strokeStyle = drawColor;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(current.x, current.y);
      ctx.stroke();

      last = current;
      path.push(last);

      // Throttle socket emissions
      if (emitTimer) clearTimeout(emitTimer);
      emitTimer = setTimeout(() => {
        // Emit drawing points via Socket.IO
        if (path.length > 0) {
          sendDrawStroke(sessionId, path.slice(-5), drawColor, userId);
        }
      }, 50);
    };

    const stop = () => {
      if (!drawing) return;
      drawing = false;
      
      if (path.length > 0) {
        // Emit drawing end via Socket.IO (saves to DB)
        sendDrawEnd(sessionId, path, drawColor, userId);
      }
      
      path = [];
      if (emitTimer) {
        clearTimeout(emitTimer);
        emitTimer = null;
      }
    };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', stop);

    return () => {
      canvas.removeEventListener('mousedown', start);
      canvas.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', stop);
      window.removeEventListener('resize', resizeCanvas);
      if (emitTimer) clearTimeout(emitTimer);
    };
  }, [isDrawing, drawColor, sessionId, userId]);

  // Receive drawings from other users
  useEffect(() => {
    if (!drawCanvasRef.current || !sessionId) return;

    const canvas = drawCanvasRef.current;
    const ctx = canvas.getContext('2d');

    // Helper function to draw received paths
    const drawPath = (points, color) => {
      if (!points || points.length < 2) return;
      
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
    };

    // Listen for drawing updates from other users
    const handleUpdateStroke = (data) => {
      if (data.userId !== userId) {
        drawPath(data.points, data.color);
      }
    };

    // Listen for clear drawings event
    const handleDrawingsCleared = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    onSocketEvent('updateStroke', handleUpdateStroke);
    onSocketEvent('drawingsCleared', handleDrawingsCleared);

    return () => {
      offSocketEvent('updateStroke', handleUpdateStroke);
      offSocketEvent('drawingsCleared', handleDrawingsCleared);
    };
  }, [sessionId, userId]);

  const handleCanvasClick = (event) => {
    if (!onCanvasClick || !enableInteraction || isDrawing) return;
    
    // Calculate normalized device coordinates
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    onCanvasClick({ x, y });
  };

  const handleClearDrawings = () => {
    if (!drawCanvasRef.current) return;
    const ctx = drawCanvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height);
    // Emit clear event to all users
    clearDrawingsSocket(sessionId, userId);
  };

  return (
    <div ref={canvasRef} className="relative w-full h-full">
      {/* Three.js Canvas */}
      <div className="w-full h-full" onClick={handleCanvasClick}>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} />
          
          <CameraController 
            onCameraChange={onCameraChange}
            externalCamera={externalCamera}
            disabled={isDrawing}
          />
          
          {/* Lighting */}
          <ambientLight intensity={lighting?.ambient || 0.5} />
          <directionalLight 
            position={[10, 10, 5]} 
            intensity={lighting?.directional || 1} 
            castShadow 
          />
          <pointLight 
            position={[0, 10, 0]} 
            intensity={lighting?.point || 0.5} 
          />
          
          {/* Model */}
          <Suspense fallback={<Loader />}>
            <Model 
              url={url} 
              fileType={fileType}
              onAnnotationClick={onAnnotationClick}
            />
          </Suspense>
        
        {/* Shapes */}
        {shapes.map((shape) => (
          <Shape3D
            key={shape.id}
            shape={shape}
            isSelected={selectedShape === shape.id}
            material={material}
          />
        ))}
        
        {/* Annotations */}
        {annotations.map((annotation) => (
          <AnnotationMarker
            key={annotation._id}
            annotation={annotation}
            onClick={onAnnotationClick}
          />
        ))}
      </Canvas>
      </div>
      
      {/* Drawing Overlay */}
      <canvas
        ref={drawCanvasRef}
        id="draw-layer"
        className={`absolute top-0 left-0 w-full h-full ${
          isDrawing ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{ zIndex: 10 }}
      />
      
      {/* Drawing Controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
        <div className="bg-dark-surface-primary/95 backdrop-blur-xl rounded-xl border border-dark-border-default shadow-2xl overflow-hidden">
          <div className="bg-dark-surface-secondary/80 px-3 py-2 border-b border-dark-border-subtle">
            <h3 className="text-xs font-semibold text-dark-text-primary tracking-wide uppercase">Drawing Tools</h3>
          </div>
          
          <div className="p-3 space-y-2">
            <button
              onClick={() => setIsDrawing(!isDrawing)}
              className={`w-full px-4 py-2.5 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 font-medium ${
                isDrawing 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
              title="Toggle Draw Mode"
            >
              <Edit3 className="w-4 h-4" />
              <span className="text-sm">{isDrawing ? 'Drawing...' : 'Draw'}</span>
            </button>
            
            {isDrawing && (
              <>
                <div className="pt-2 border-t border-dark-border-subtle">
                  <label className="text-xs font-medium text-dark-text-tertiary block mb-2">Pen Color</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={drawColor}
                      onChange={(e) => setDrawColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border-2 border-dark-border-default"
                      title="Pick color"
                    />
                    <span className="text-xs font-mono text-dark-text-secondary">{drawColor}</span>
                  </div>
                </div>
                
                <button
                  onClick={handleClearDrawings}
                  className="w-full px-4 py-2.5 bg-red-600/10 text-red-400 rounded-lg hover:bg-red-600 hover:text-white transition-all duration-200 flex items-center justify-center space-x-2 font-medium"
                  title="Clear all drawings"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm">Clear All</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

Viewer3D.displayName = 'Viewer3D';

export default Viewer3D;
