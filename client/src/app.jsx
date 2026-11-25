import React from "react";
import { createRoot } from "react-dom/client";
import { Map } from "./map.jsx";
import { BottomNav } from "../src/components/bottom-nav.jsx";
import "leaflet/dist/leaflet.css";
import "./App.css";

const root = createRoot(document.getElementById("app"));

root.render(
  <>
    <Map />
    <BottomNav />
  </>,
);
