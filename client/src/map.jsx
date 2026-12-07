import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";
import { LocationControl } from "./components/geolocation.jsx";
import { DataLoader } from "./components/data-loader.jsx";
import { SavedPlacesLayer } from "./components/saved-places-layer.jsx";
import { Routing } from "./components/routing.jsx";
import { FeatureCard } from "./components/UI/FeatureCard/feature-card.jsx";

const apiKey = import.meta.env.VITE_THUNDERFOREST_API_KEY;

// Compose the map and its overlays, the active view decides which markers appear
export function Map({ view, selectedDatasets = [] }) {
  // Default the map to Manchester
  const mcr = [53.483959, -2.244644];

  return (
    <MapContainer
      center={mcr}
      zoom={11}
      scrollWheelZoom={true}
      zoomControl={false}
    >
      <TileLayer
        maxNativeZoom={19}
        maxZoom={19}
        minZoom={9}
        apikey={apiKey}
        url="https://api.thunderforest.com/atlas/{z}/{x}/{y}{r}.png?apikey={apikey}"
      />

      {/* Map controls and overlays live inside MapContainer so they can use Leaflet functions */}
      <ZoomControl />
      <LocationControl />
      {view === "favorites" ? (
        <SavedPlacesLayer />
      ) : (
        <DataLoader selectedDatasets={selectedDatasets} />
      )}

      <Routing />
      <FeatureCard />
    </MapContainer>
  );
}
