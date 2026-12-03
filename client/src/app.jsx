import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Map } from "./map.jsx";
import { BottomNav } from "./components/UI/BottomNav/bottom-nav.jsx";
import { AccountPage } from "./components/UI/BottomNav/account-page.jsx";
import { SearchBar } from "./components/UI/Search/search-bar.jsx";

import "leaflet/dist/leaflet.css";

function App() {
  const [mapView, setMapView] = useState("map");

  return (
    <>
      {mapView !== "account" && <Map view={mapView} />}
      {mapView !== "account" && <SearchBar />}
      {mapView === "account" && <AccountPage />}
      <BottomNav onViewChange={setMapView} />
    </>
  );
}

const root = createRoot(document.getElementById("app"));
root.render(<App />);
