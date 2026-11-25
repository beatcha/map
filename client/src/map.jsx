import { MapContainer, TileLayer, useMap, Marker, Popup } from "react-leaflet";
import { LocationMarker } from "./components/geolocation.jsx";
import { DataLoader } from "./components/optimised-component.jsx";
import { Geocode } from "./components/geocoding.jsx";
import { Routing, RouteLine } from "./components/routing.jsx";

const apiKey = import.meta.env.VITE_EXAMPLE_API_KEY;

export function Map() {
  const mcr = [53.483959, -2.244644];

  return (
    <MapContainer center={mcr} zoom={11} scrollWheelZoom={true}>
      <RouteLine />
      {/* <DataLoader /> */}
      {/* <LocationMarker /> */}
      {/* <Geocode /> */}

      <TileLayer
        maxNativeZoom={19}
        maxZoom={19}
        apikey={apiKey}
        url="https://api.thunderforest.com/atlas/{z}/{x}/{y}{r}.png?apikey={apikey}"
      />
    </MapContainer>
  );
}
