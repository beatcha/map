import { Map } from "./map.jsx";
import "./App.css";
import { createRoot } from "react-dom/client";
import "leaflet/dist/leaflet.css";


const root = createRoot(document.getElementById("app"));
root.render(<Map />);
