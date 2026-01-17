import Map from './components/Map';
import Toolbar from './components/Toolbar';
import './App.css';

function App() {
  return (
    <div className="app">
      <Toolbar />
      <div className="map-container">
        <Map />
      </div>
    </div>
  );
}

export default App;
