import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Map } from "./map.jsx";
import { BottomNav } from "./components/UI/BottomNav/bottom-nav.jsx";
import { AccountPage } from "./components/UI/BottomNav/account-page.jsx";
import { SearchBar } from "./components/UI/Filter/filter.jsx";

import "leaflet/dist/leaflet.css";

function App() {
  const [mapView, setMapView] = useState("map");
  const [selectedDatasets, setSelectedDatasets] = useState([]);

  const toggleDataset = (slug) => {
    setSelectedDatasets((current) =>
      current.includes(slug)
        ? current.filter((selected) => selected !== slug)
        : [...current, slug],
    );
  };

  return (
    <>
      {mapView !== "account" && (
        <Map
          key={`map-${mapView}`}
          view={mapView}
          selectedDatasets={selectedDatasets}
        />
      )}
      {mapView !== "account" && (
        <SearchBar
          key={`filter-${mapView}`}
          selectedDatasets={selectedDatasets}
          onChange={toggleDataset}
        />
      )}
      {mapView === "account" && <AccountPage />}
      <BottomNav onViewChange={setMapView} />
    </>
  );
}

const root = createRoot(document.getElementById("app"));
root.render(<App />);
