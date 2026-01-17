# 🗺️ OpenStreetMap Drawing Application

A powerful web application for drawing and managing geometrical features on OpenStreetMap with intelligent overlap detection and auto-trimming capabilities.

## 🚀 Features

- **Interactive Map Rendering**: Smooth OpenStreetMap free tiles with zooming and panning
- **Multiple Shape Types**: Draw Polygons, Rectangles, Circles, and Line Strings
- **Smart Overlap Prevention**: Automatic detection and trimming of overlapping polygonal features
- **Shape Limits**: Configurable maximum counts for each shape type
- **GeoJSON Export**: Export all drawn features with properties in GeoJSON format
- **Modern UI**: Clean, responsive sidebar toolbar with real-time feedback
- **Type-Safe**: Built with React + TypeScript for reliability

## 📋 Prerequisites

- Node.js (v20.12.1 or higher)
- npm (v10.9.0 or higher)

## 🛠️ Setup & Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd map-drawing-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Navigate to `http://localhost:5173`

## 📦 Build for Production

```bash
npm run build
npm run preview
```

## 🎯 Usage Guide

### Drawing Shapes

1. **Polygon**
   - Click the "Polygon" button in the toolbar
   - Click on the map to add points
   - Double-click to finish the polygon

2. **Rectangle**
   - Click the "Rectangle" button
   - Click once for the first corner
   - Move mouse and click again for the opposite corner

3. **Circle**
   - Click the "Circle" button
   - Click once to set the center
   - Move mouse to adjust radius and click to finish

4. **Line String**
   - Click the "Line String" button
   - Click to add points along the line
   - Double-click to finish the line

### Exporting Features

- Click the "Export GeoJSON" button in the toolbar
- A `.geojson` file will be downloaded with all drawn features

### Clearing Features

- Click "Clear All" to remove all drawn features from the map

## 🧠 Polygon Overlap Logic

The application implements sophisticated spatial analysis to prevent overlapping polygonal features:

### Overlap Detection

1. **Spatial Intersection Check**
   - Uses Turf.js `intersect()` to detect if two polygons share any area
   - Applies only to polygonal shapes (Circle, Rectangle, Polygon)
   - Line Strings are exempt and can freely cross any shape

2. **Full Containment Check**
   - Uses Turf.js `booleanContains()` to check if a new polygon is fully enclosed
   - If detected, the operation is blocked with an error message
   - Prevents creating nested polygons

### Auto-Trimming Process

When overlap is detected:

1. **Calculate Difference**
   ```typescript
   const difference = turf.difference(
     turf.featureCollection([newPolygon, existingPolygon])
   );
   ```
   - Uses Turf.js `difference()` operation
   - Subtracts overlapping area from the new polygon
   - Preserves the non-overlapping portion

2. **Iterative Trimming**
   - Process repeats for each existing polygon
   - Result is progressively trimmed against all overlaps
   - If completely overlapped, the operation is rejected

3. **Geometry Preservation**
   - Maintains valid GeoJSON geometry structure
   - Handles both Polygon and MultiPolygon results
   - Ensures closed rings and proper coordinate ordering

### Implementation Details

```typescript
// Core overlap checking function
export const trimOverlap = (
  newGeometry: GeoJSON.Geometry,
  existingGeometries: GeoJSON.Geometry[]
): GeoJSON.Geometry | null => {
  let resultPoly = turf.polygon(newGeometry.coordinates);
  
  for (const existingGeom of existingGeometries) {
    const existingPoly = turf.polygon(existingGeom.coordinates);
    const difference = turf.difference(
      turf.featureCollection([resultPoly, existingPoly])
    );
    
    if (!difference) return null; // Completely overlapped
    resultPoly = difference;
  }
  
  return resultPoly.geometry;
};
```

## 📊 Sample GeoJSON Export

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [-0.09, 51.505],
            [-0.08, 51.505],
            [-0.08, 51.515],
            [-0.09, 51.515],
            [-0.09, 51.505]
          ]
        ]
      },
      "properties": {
        "id": "polygon-1234567890-abc123",
        "type": "polygon",
        "name": "Polygon 1",
        "color": "#3388ff",
        "createdAt": "2026-01-17T16:30:00.000Z"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [-0.085, 51.508],
            [-0.075, 51.508],
            [-0.075, 51.512],
            [-0.085, 51.512],
            [-0.085, 51.508]
          ]
        ]
      },
      "properties": {
        "id": "rectangle-1234567891-def456",
        "type": "rectangle",
        "name": "Rectangle 1",
        "color": "#ff3388",
        "createdAt": "2026-01-17T16:31:00.000Z"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [-0.095, 51.500],
          [-0.085, 51.510],
          [-0.075, 51.505]
        ]
      },
      "properties": {
        "id": "lineString-1234567892-ghi789",
        "type": "lineString",
        "name": "Line String 1",
        "color": "#ff8833",
        "createdAt": "2026-01-17T16:32:00.000Z"
      }
    }
  ]
}
```

## ⚙️ Configuration

Shape limits can be easily adjusted in [src/config/shapeConfig.ts](src/config/shapeConfig.ts):

```typescript
export const SHAPE_LIMITS = {
  polygon: 10,      // Maximum polygons
  rectangle: 10,    // Maximum rectangles
  circle: 5,        // Maximum circles
  lineString: 15,   // Maximum line strings
};
```

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Map.tsx         # Main map component
│   ├── DrawingHandler.tsx  # Drawing logic
│   └── Toolbar.tsx     # Control toolbar
├── store/              # State management
│   └── mapStore.ts     # Zustand store
├── utils/              # Utility functions
│   ├── geometryUtils.ts    # Spatial operations
│   └── exportUtils.ts      # GeoJSON export
├── types/              # TypeScript types
│   └── features.ts     # Feature interfaces
├── config/             # Configuration
│   └── shapeConfig.ts  # Shape limits & colors
├── App.tsx             # Root component
└── main.tsx            # Entry point
```

## 🧪 Technologies Used

- **React 19.2.0**: UI framework
- **TypeScript 5.9.3**: Type safety
- **Vite 7.2.4**: Build tool & dev server
- **Leaflet 1.9.4**: Map rendering
- **React-Leaflet**: React bindings for Leaflet
- **Turf.js**: Spatial analysis & geometry operations
- **Zustand**: State management
- **OpenStreetMap**: Free map tiles

## 🎨 Features Breakdown

### ✅ Implemented

- [x] OpenStreetMap tile rendering
- [x] Smooth zooming and panning
- [x] Draw Circle, Rectangle, Polygon, Line String
- [x] Side toolbar (no modals)
- [x] Non-overlapping polygon constraint
- [x] Auto-trim overlapping areas
- [x] Block fully enclosed polygons
- [x] Line Strings exempt from overlap rules
- [x] GeoJSON export with properties
- [x] Dynamic shape limits configuration
- [x] Type-safe implementation
- [x] Modular code structure
- [x] Inline comments for complex logic

## 🚀 Deployment

### Recommended Platforms

1. **Vercel** (Recommended)
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Netlify**
   ```bash
   npm run build
   # Drag & drop the 'dist' folder to Netlify
   ```

3. **GitHub Pages**
   ```bash
   npm run build
   # Deploy the 'dist' folder
   ```

## 📝 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Made with ❤️ using React + TypeScript + OpenStreetMap**
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
