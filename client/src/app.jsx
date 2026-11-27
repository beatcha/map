import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Map } from "./map.jsx";
import { BottomNav } from "./components/UI/BottomNav/bottom-nav.jsx";
import { SearchBar } from "./components/UI/Search/search-bar.jsx";
import { LocationDetail } from "./components/feature-page.jsx";

import "leaflet/dist/leaflet.css";

const root = createRoot(document.getElementById("app"));

root.render(
  <BrowserRouter>
    <Routes>
      {/* Main map view bottom nav */}
      <Route
        path="/"
        element={
          <>
            <Map />
            <SearchBar />
            <BottomNav />
          </>
        }
      />

      {/* Dynamic page for each feature */}
      <Route path="/location/:slug/:id" element={<LocationDetail />} />
    </Routes>
  </BrowserRouter>,
);
