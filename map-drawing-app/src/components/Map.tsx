import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import { useMapStore } from '../store/mapStore';
import { MAP_CONFIG } from '../config/shapeConfig';
import DrawingHandler from './DrawingHandler';
import 'leaflet/dist/leaflet.css';
import './Map.css';

const Map: React.FC = () => {
  const features = useMapStore((state) => state.features);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={[MAP_CONFIG.defaultCenter.lat, MAP_CONFIG.defaultCenter.lng]}
        zoom={MAP_CONFIG.defaultZoom}
        minZoom={MAP_CONFIG.minZoom}
        maxZoom={MAP_CONFIG.maxZoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {features.map((feature) => (
          <GeoJSON
            key={feature.id}
            data={feature.geometry}
            style={{
              color: feature.properties.color,
              fillColor: feature.properties.color,
              fillOpacity: 0.4,
              weight: 3,
            }}
          />
        ))}

        <DrawingHandler />
      </MapContainer>
    </div>
  );
};

export default Map;
