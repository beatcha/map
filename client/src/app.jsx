import { createRoot } from "react-dom/client";
import { Map } from "./map.jsx";
import { BottomNav } from "./components/UI/BottomNav/bottom-nav.jsx";
import { SearchBar } from "./components/UI/Search/search-bar.jsx";

import "leaflet/dist/leaflet.css";

const root = createRoot(document.getElementById("app"));

root.render(
  <>
    <Map />
    <SearchBar />
    <BottomNav />
  </>,
);
