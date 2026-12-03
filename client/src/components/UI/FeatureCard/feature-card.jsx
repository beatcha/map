import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import { SavePlaceButton } from "./save-place.jsx";
import "./feature-card.css";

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

export function FeatureCard() {
  const [selection, setSelection] = useState(null);
  const [routeMessage, setRouteMessage] = useState("");

  useEffect(() => {
    const handleFeatureSelected = (event) => {
      setSelection(event.detail);
      setRouteMessage("");
    };
    const handleRouteStatus = (event) => setRouteMessage(event.detail.message);

    window.addEventListener("feature-selected", handleFeatureSelected);
    window.addEventListener("route-status", handleRouteStatus);
    return () => {
      window.removeEventListener("feature-selected", handleFeatureSelected);
      window.removeEventListener("route-status", handleRouteStatus);
    };
  }, []);

  if (!selection) return null;

  const { feature, coordinates, dataset, featureId } = selection;
  const title = getFeatureName(feature, dataset);

  const handleDirections = () => {
    setRouteMessage("Finding walking directions…");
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
      {feature.properties?.function &&
        feature.properties.function !== title && (
          <p className="feature-card-type">{feature.properties.function}</p>
        )}
      <button
        className="feature-card-action"
        type="button"
        onClick={handleDirections}
      >
        <DirectionsWalkIcon fontSize="small" />
        Find directions from my location
      </button>
      <SavePlaceButton selection={selection} name={title} />
      {routeMessage && (
        <p className="feature-card-status" role="status">
          {routeMessage}
        </p>
      )}
    </section>
  );
}
