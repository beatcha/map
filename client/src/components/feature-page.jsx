import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getFeatureCoords } from "./geo-util.jsx";

export function LocationDetail() {
  const { slug, id } = useParams();
  const [location, setLocation] = useState(null);

  useEffect(() => {
    fetch(`/data/${slug}.geojson`)
      .then((res) => res.json())
      .then((data) => {
        const feature = data.features?.find(
          (f) => String(f.properties.ID) === id,
        );
        if (feature) {
          const coords = getFeatureCoords(feature, data.crs?.properties?.name);
          setLocation({ feature, coords });
        }
      });
  }, [slug, id]);

  if (!location) return <p>Loading...</p>;

  const { feature, coords } = location; // coords is [lat, lng]

  return (
    <div>
      <Link to="/">← Back to Map</Link>
      <h1>{feature.properties.DISTNAME}</h1>

      {/* Ready for your future directions implementation */}
      <p>
        Coordinates: {coords[0]}, {coords[1]}
      </p>

      <ul>
        {Object.entries(feature.properties).map(([k, v]) => (
          <li key={k}>
            {k}: {String(v)}
          </li>
        ))}
      </ul>
    </div>
  );
}
