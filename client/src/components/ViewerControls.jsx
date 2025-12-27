import { useState } from 'react';
import { Move, RotateCw, Maximize2, Palette, Ruler, Sun, Eye, Home, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Viewer Controls Component
 * Provides UI for 3D editing tools: transform, materials, measurements, lighting
 */
const ViewerControls = ({ 
  onTransformModeChange,
  onMaterialChange,
  onMeasurementStart,
  onLightingChange,
  onLayerToggle,
  onResetCamera,
  transformMode = null,
  measurementMode = null,
  layers = { models: true, annotations: true, grid: true },
  material: propMaterial,
  lighting: propLighting
}) => {
  const [showMaterialPanel, setShowMaterialPanel] = useState(false);
  const [showLightingPanel, setShowLightingPanel] = useState(false);
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  
  const material = propMaterial || {
    color: '#888888',
    opacity: 1.0,
    metalness: 0.5,
    roughness: 0.5
  };
  
  const lighting = propLighting || {
    ambient: 0.5,
    directional: 1.0,
    point: 0.5
  };

  const handleMaterialChange = (property, value) => {
    const updated = { ...material, [property]: value };
    onMaterialChange?.(updated);
  };

  const handleLightingChange = (property, value) => {
    const updated = { ...lighting, [property]: parseFloat(value) };
    onLightingChange?.(updated);
  };

  return (
    <div className="absolute top-4 right-4 z-10 w-64 max-h-[calc(100vh-8rem)] overflow-y-auto">
      {/* Main Control Panel */}
      <div className="bg-dark-surface-primary/95 backdrop-blur-xl rounded-xl border border-dark-border-default shadow-2xl overflow-hidden">
        
        {/* Quick Actions Bar */}
        <div className="bg-dark-surface-secondary/80 px-4 py-3 border-b border-dark-border-subtle">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-dark-text-primary tracking-wide">VIEWER CONTROLS</h3>
            <button
              onClick={onResetCamera}
              className="p-1.5 rounded-lg bg-dark-surface-tertiary hover:bg-cosmic-600 text-dark-text-secondary hover:text-white transition-all duration-200"
              title="Reset Camera View"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Transform Tools */}
        <div className="p-3 border-b border-dark-border-subtle">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-dark-text-tertiary uppercase tracking-wider">Transform</span>
            <span className="text-xs text-dark-text-muted">G / R / S</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onTransformModeChange?.('translate')}
              className={`group relative px-3 py-2.5 rounded-lg transition-all duration-200 flex flex-col items-center justify-center space-y-1 ${
                transformMode === 'translate' 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
              title="Move (G)"
            >
              <Move className="w-5 h-5" />
              <span className="text-xs font-medium">Move</span>
            </button>
            <button
              onClick={() => onTransformModeChange?.('rotate')}
              className={`group relative px-3 py-2.5 rounded-lg transition-all duration-200 flex flex-col items-center justify-center space-y-1 ${
                transformMode === 'rotate' 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
              title="Rotate (R)"
            >
              <RotateCw className="w-5 h-5" />
              <span className="text-xs font-medium">Rotate</span>
            </button>
            <button
              onClick={() => onTransformModeChange?.('scale')}
              className={`group relative px-3 py-2.5 rounded-lg transition-all duration-200 flex flex-col items-center justify-center space-y-1 ${
                transformMode === 'scale' 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
              title="Scale (S)"
            >
              <Maximize2 className="w-5 h-5" />
              <span className="text-xs font-medium">Scale</span>
            </button>
          </div>
        </div>

        {/* Measurement Tools */}
        <div className="p-3 border-b border-dark-border-subtle">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-dark-text-tertiary uppercase tracking-wider">Measurements</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onMeasurementStart?.('distance')}
              className={`px-3 py-2.5 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                measurementMode === 'distance' 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
            >
              <Ruler className="w-4 h-4" />
              <span className="text-xs font-medium">Distance</span>
            </button>
            <button
              onClick={() => onMeasurementStart?.('angle')}
              className={`px-3 py-2.5 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                measurementMode === 'angle' 
                  ? 'bg-cosmic-600 text-white shadow-lg shadow-cosmic-600/30 ring-2 ring-cosmic-500/50' 
                  : 'bg-dark-surface-tertiary text-dark-text-secondary hover:bg-dark-surface-tertiary/80 hover:text-white'
              }`}
            >
              <Ruler className="w-4 h-4 rotate-45" />
              <span className="text-xs font-medium">Angle</span>
            </button>
          </div>
        </div>

        {/* Material Editor */}
        <div className="border-b border-dark-border-subtle">
          <button
            onClick={() => setShowMaterialPanel(!showMaterialPanel)}
            className="w-full px-4 py-3 flex items-center justify-between text-dark-text-secondary hover:text-dark-text-primary hover:bg-dark-surface-secondary/50 transition-all duration-200"
          >
            <div className="flex items-center space-x-2">
              <Palette className="w-4 h-4" />
              <span className="text-sm font-medium">Materials</span>
            </div>
            {showMaterialPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showMaterialPanel && (
            <div className="px-4 pb-4 space-y-4 bg-dark-surface-secondary/30">
              <div>
                <label className="text-xs font-medium text-dark-text-tertiary block mb-2">Color</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={material.color}
                    onChange={(e) => handleMaterialChange('color', e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border-2 border-dark-border-default"
                  />
                  <span className="text-sm font-mono text-dark-text-secondary">{material.color}</span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-dark-text-tertiary">Opacity</label>
                  <span className="text-xs font-mono text-dark-text-primary bg-dark-surface-tertiary px-2 py-1 rounded">{material.opacity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={material.opacity}
                  onChange={(e) => handleMaterialChange('opacity', parseFloat(e.target.value))}
                  className="w-full h-2 bg-dark-surface-tertiary rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-dark-text-tertiary">Metalness</label>
                  <span className="text-xs font-mono text-dark-text-primary bg-dark-surface-tertiary px-2 py-1 rounded">{material.metalness.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={material.metalness}
                  onChange={(e) => handleMaterialChange('metalness', parseFloat(e.target.value))}
                  className="w-full h-2 bg-dark-surface-tertiary rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-dark-text-tertiary">Roughness</label>
                  <span className="text-xs font-mono text-dark-text-primary bg-dark-surface-tertiary px-2 py-1 rounded">{material.roughness.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={material.roughness}
                  onChange={(e) => handleMaterialChange('roughness', parseFloat(e.target.value))}
                  className="w-full h-2 bg-dark-surface-tertiary rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
            </div>
          )}
        </div>


        {/* Lighting Controls */}
        <div className="border-b border-dark-border-subtle">
          <button
            onClick={() => setShowLightingPanel(!showLightingPanel)}
            className="w-full px-4 py-3 flex items-center justify-between text-dark-text-secondary hover:text-dark-text-primary hover:bg-dark-surface-secondary/50 transition-all duration-200"
          >
            <div className="flex items-center space-x-2">
              <Sun className="w-4 h-4" />
              <span className="text-sm font-medium">Lighting</span>
            </div>
            {showLightingPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showLightingPanel && (
            <div className="px-4 pb-4 space-y-4 bg-dark-surface-secondary/30">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-dark-text-tertiary">Ambient</label>
                  <span className="text-xs font-mono text-dark-text-primary bg-dark-surface-tertiary px-2 py-1 rounded">{lighting.ambient.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={lighting.ambient}
                  onChange={(e) => handleLightingChange('ambient', e.target.value)}
                  className="w-full h-2 bg-dark-surface-tertiary rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-dark-text-tertiary">Directional</label>
                  <span className="text-xs font-mono text-dark-text-primary bg-dark-surface-tertiary px-2 py-1 rounded">{lighting.directional.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={lighting.directional}
                  onChange={(e) => handleLightingChange('directional', e.target.value)}
                  className="w-full h-2 bg-dark-surface-tertiary rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-dark-text-tertiary">Point Light</label>
                  <span className="text-xs font-mono text-dark-text-primary bg-dark-surface-tertiary px-2 py-1 rounded">{lighting.point.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={lighting.point}
                  onChange={(e) => handleLightingChange('point', e.target.value)}
                  className="w-full h-2 bg-dark-surface-tertiary rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
            </div>
          )}
        </div>

        {/* Layers Toggle */}
        <div>
          <button
            onClick={() => setShowLayersPanel(!showLayersPanel)}
            className="w-full px-4 py-3 flex items-center justify-between text-dark-text-secondary hover:text-dark-text-primary hover:bg-dark-surface-secondary/50 transition-all duration-200"
          >
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4" />
              <span className="text-sm font-medium">Layers</span>
            </div>
            {showLayersPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          {showLayersPanel && (
            <div className="px-4 pb-4 space-y-3 bg-dark-surface-secondary/30">
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-dark-text-secondary group-hover:text-dark-text-primary transition-colors">Models</span>
                <input
                  type="checkbox"
                  checked={layers.models}
                  onChange={(e) => onLayerToggle?.('models', e.target.checked)}
                  className="w-5 h-5 rounded bg-dark-surface-tertiary border-dark-border-default text-cosmic-600 focus:ring-2 focus:ring-cosmic-500 focus:ring-offset-0 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-dark-text-secondary group-hover:text-dark-text-primary transition-colors">Annotations</span>
                <input
                  type="checkbox"
                  checked={layers.annotations}
                  onChange={(e) => onLayerToggle?.('annotations', e.target.checked)}
                  className="w-5 h-5 rounded bg-dark-surface-tertiary border-dark-border-default text-cosmic-600 focus:ring-2 focus:ring-cosmic-500 focus:ring-offset-0 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-dark-text-secondary group-hover:text-dark-text-primary transition-colors">Grid</span>
                <input
                  type="checkbox"
                  checked={layers.grid}
                  onChange={(e) => onLayerToggle?.('grid', e.target.checked)}
                  className="w-5 h-5 rounded bg-dark-surface-tertiary border-dark-border-default text-cosmic-600 focus:ring-2 focus:ring-cosmic-500 focus:ring-offset-0 cursor-pointer"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewerControls;
