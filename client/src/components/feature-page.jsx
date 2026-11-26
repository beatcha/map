import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export function LocationDetail() {
  const { id } = useParams();
  const [feature, setFeature] = useState(null);

  const i = id.lastIndexOf("-");
  const slug = id.slice(0, i);
  const index = id.slice(i + 1);

  useEffect(() => {
    fetch(`/data/${slug}.geojson`)
      .then((res) => res.json())
      .then((data) => setFeature(data.features[index]));
  }, [slug, index]);

  if (!feature) return;

  return (
    <div>
      <Link to="/">← Back to Map</Link>
      <h1>{feature.properties.DISTNAME}</h1>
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
