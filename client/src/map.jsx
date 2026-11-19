import { MapContainer, TileLayer, useMap, Marker, Popup } from "react-leaflet";
import { Galleries } from "./components/galleries.jsx";
import { Libraries } from "./components/libraries.jsx";
// import { Universities } from "./components/libraries.jsx";

export function Map() {
  const mcr = [53.483959, -2.244644];

  return (
    <MapContainer center={mcr} zoom={11} scrollWheelZoom={true}>
      <TileLayer
        maxNativeZoom={19}
        maxZoom={19}
        apikey="6bfc48b69670482795b98c3a0e274e5a"
        url="https://api.thunderforest.com/atlas/{z}/{x}/{y}{r}.png?apikey={apikey}"
      />
      <Libraries />
      <Galleries />
      {/* <Universites /> */}
      
    </MapContainer>


  );
}




