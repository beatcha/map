import { MapContainer, TileLayer, useMap, Marker, Popup } from "react-leaflet";
import { DataLoader } from "./components/optimised-component.jsx";
import { Galleries } from "./components/galleries.jsx";
import { Libraries } from "./components/libraries.jsx";
// import { Universities } from "./components/libraries.jsx";

const apiKey = import.meta.env.VITE_EXAMPLE_API_KEY;

export function Map() {
  const mcr = [53.483959, -2.244644];

  return (
    <MapContainer center={mcr} zoom={11} scrollWheelZoom={true}>
      <TileLayer
        maxNativeZoom={19}
        maxZoom={19}
        apikey={apiKey}
        url="https://api.thunderforest.com/atlas/{z}/{x}/{y}{r}.png?apikey={apikey}"
      />

      {/* <Galleries /> */}
      <DataLoader />
      {/* <Libraries /> */}
      {/* <Universites /> */}
    </MapContainer>
  );
}
