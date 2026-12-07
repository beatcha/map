import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Map } from "./map.jsx";
import { BottomNav } from "./components/UI/BottomNav/bottom-nav.jsx";
import { AccountPage } from "./components/UI/BottomNav/account-page.jsx";
import { SearchBar } from "./components/UI/Filter/filter.jsx";

import "leaflet/dist/leaflet.css";

// Keep the selected view and active place filters at the top level for the map and nav
function App() {
  // "map", "favourites", and "account" control which main screen is visible
  const [mapView, setMapView] = useState("map");
  // Store filter choices here so changing views does not lose them
  const [selectedDatasets, setSelectedDatasets] = useState([]);

  // Add or remove one dataset slug without changing the current selection array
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
        // Refresh the map when switching between regular and favourites markers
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
      {/* Account replaces the map while the navigation remains available */}
      {mapView === "account" && <AccountPage />}
      <BottomNav onViewChange={setMapView} />
    </>
  );
}

// Attach the app to the element declared in index.html
const root = createRoot(document.getElementById("app"));
root.render(<App />);
