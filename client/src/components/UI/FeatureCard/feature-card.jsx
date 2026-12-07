import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import { SavePlaceButton } from "./save-place.jsx";
import "./feature-card.css";

// Try common source property names, falling back to the dataset identifier
function getFeatureName(feature, dataset) {
  const properties = feature.properties ?? {};
  return (
    properties.DISTNAME ??
    properties.distName1 ??
    properties.name ??
    properties.function ??
    dataset
  );
}

// More readable labels for datasets whose names are not easily read
const FEATURE_TYPE_LABELS = {
  "art-galleries": "Art gallery",
  libraries: "Library",
  universities: "University",
  "better-facilities": "Better facility",
};

function getFeatureType(dataset) {
  return FEATURE_TYPE_LABELS[dataset] ?? null;
}

export function FeatureCard() {
  const [selection, setSelection] = useState(null);
  const [routeMessage, setRouteMessage] = useState("");

  // Listen for marker selections and routing status updates from map layers
  useEffect(() => {
    const handleFeatureSelected = (event) => {
      // The selected marker provides everything needed for details and actions
      setSelection(event.detail);
    };
    const handleRouteStatus = (event) => setRouteMessage(event.detail.message);
    window.addEventListener("feature-selected", handleFeatureSelected);
    window.addEventListener("route-status", handleRouteStatus);
    return () => {
      window.removeEventListener("feature-selected", handleFeatureSelected);
      window.removeEventListener("route-status", handleRouteStatus);
    };
  }, []);

  // Keep the map unobstructed until a marker has been selected
  if (!selection) return null;

  const { feature, coordinates, dataset, featureId } = selection;
  const title = getFeatureName(feature, dataset);
  const featureType = getFeatureType(dataset);

  // Create a route to the selected feature
  const handleDirections = () => {
    window.dispatchEvent(
      new CustomEvent("route-to-feature", {
        detail: { destination: coordinates, dataset, featureId },
      }),
    );
  };

  return (
    <section className="feature-card" aria-labelledby="feature-card-title">
      <button
        className="feature-card-close"
        type="button"
        aria-label="Close feature details"
        onClick={() => setSelection(null)}
      >
        <CloseIcon fontSize="small" />
      </button>

      <h2 id="feature-card-title">{title}</h2>
      {featureType && (
        <p className="feature-card-type">
          <strong>Feature type:</strong> {featureType}
        </p>
      )}
      {feature.properties?.activity && (
        <p className="feature-card-type">
          <strong>Activity:</strong> {feature.properties.activity}
        </p>
      )}
      {/* Optional source fields are shown only when the dataset provides them */}
      {feature.properties?.description && (
        <p>{feature.properties.description}</p>
      )}
      {feature.properties?.url && (
        <p>
          <a href={feature.properties.url} target="_blank" rel="noreferrer">
            View on Better
          </a>
        </p>
      )}
      {feature.properties?.function &&
        feature.properties.function !== title &&
        !featureType && (
          <p className="feature-card-type">{feature.properties.function}</p>
        )}
      <div className="feature-card-actions">
        <button
          className="feature-card-action"
          type="button"
          onClick={handleDirections}
        >
          <DirectionsWalkIcon fontSize="small" />
          Find directions
        </button>
        <SavePlaceButton selection={selection} name={title} />
      </div>
      {routeMessage && (
        <p className="feature-card-status" role="status">
          {routeMessage}
        </p>
      )}
    </section>
  );
}
