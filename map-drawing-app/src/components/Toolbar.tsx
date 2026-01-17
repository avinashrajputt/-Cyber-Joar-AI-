import { useMapStore } from '../store/mapStore';
import { SHAPE_LIMITS } from '../config/shapeConfig';
import { exportToGeoJSON, downloadGeoJSON } from '../utils/exportUtils';
import type { DrawingMode } from '../types/features';
import './Toolbar.css';

const Toolbar: React.FC = () => {
  const drawingMode = useMapStore((state) => state.drawingMode);
  const features = useMapStore((state) => state.features);
  const setDrawingMode = useMapStore((state) => state.setDrawingMode);
  const getFeaturesByType = useMapStore((state) => state.getFeaturesByType);
  const clearAllFeatures = useMapStore((state) => state.clearAllFeatures);

  const handleDrawingModeChange = (mode: DrawingMode) => {
    if (drawingMode === mode) {
      setDrawingMode(null);
    } else {
      setDrawingMode(mode);
    }
  };

  const handleExport = () => {
    if (features.length === 0) {
      alert('No features to export');
      return;
    }

    const geojson = exportToGeoJSON(features);
    downloadGeoJSON(geojson, `map-features-${Date.now()}.geojson`);
  };

  const handleClear = () => {
    if (features.length === 0) return;
    
    if (window.confirm('Are you sure you want to clear all features?')) {
      clearAllFeatures();
    }
  };

  const getButtonClass = (mode: string) => {
    return `toolbar-button ${drawingMode === mode ? 'active' : ''}`;
  };

  const getFeatureCount = (type: string) => {
    return getFeaturesByType(type).length;
  };

  return (
    <div className="toolbar">
      <div className="toolbar-header">
        <h2>Drawing Tools</h2>
        <p className="toolbar-subtitle">Click a tool to start drawing</p>
      </div>

      <div className="toolbar-section">
        <h3>Shape Tools</h3>
        
        <button
          className={getButtonClass('polygon')}
          onClick={() => handleDrawingModeChange('polygon')}
          title="Draw Polygon (click points, double-click to finish)"
        >
          <span className="icon">▲</span>
          <span className="label">Polygon</span>
          <span className="count">
            {getFeatureCount('polygon')}/{SHAPE_LIMITS.polygon}
          </span>
        </button>

        <button
          className={getButtonClass('rectangle')}
          onClick={() => handleDrawingModeChange('rectangle')}
          title="Draw Rectangle (click two opposite corners)"
        >
          <span className="icon">▭</span>
          <span className="label">Rectangle</span>
          <span className="count">
            {getFeatureCount('rectangle')}/{SHAPE_LIMITS.rectangle}
          </span>
        </button>

        <button
          className={getButtonClass('circle')}
          onClick={() => handleDrawingModeChange('circle')}
          title="Draw Circle (click center, then click to set radius)"
        >
          <span className="icon">●</span>
          <span className="label">Circle</span>
          <span className="count">
            {getFeatureCount('circle')}/{SHAPE_LIMITS.circle}
          </span>
        </button>

        <button
          className={getButtonClass('lineString')}
          onClick={() => handleDrawingModeChange('lineString')}
          title="Draw Line (click points, double-click to finish)"
        >
          <span className="icon">╱</span>
          <span className="label">Line String</span>
          <span className="count">
            {getFeatureCount('lineString')}/{SHAPE_LIMITS.lineString}
          </span>
        </button>
      </div>

      <div className="toolbar-section">
        <h3>Actions</h3>
        
        <button
          className="toolbar-button export-button"
          onClick={handleExport}
          disabled={features.length === 0}
          title="Export all features as GeoJSON"
        >
          <span className="icon">↓</span>
          <span className="label">Export GeoJSON</span>
        </button>

        <button
          className="toolbar-button clear-button"
          onClick={handleClear}
          disabled={features.length === 0}
          title="Clear all features"
        >
          <span className="icon">✕</span>
          <span className="label">Clear All</span>
        </button>
      </div>

      <div className="toolbar-info">
        <div className="info-item">
          <strong>Total Features:</strong> {features.length}
        </div>
        {drawingMode && (
          <div className="info-item drawing-active">
            Drawing: {drawingMode}
          </div>
        )}
      </div>

      <div className="toolbar-help">
        <h4>💡 Tips</h4>
        <ul>
          <li>Polygonal shapes (circle, rectangle, polygon) cannot overlap</li>
          <li>Overlaps are automatically trimmed</li>
          <li>Line strings can freely cross any shape</li>
          <li>Double-click to finish polygon/line drawing</li>
        </ul>
      </div>
    </div>
  );
};

export default Toolbar;
