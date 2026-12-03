import { DATASETS } from "../../geo-util.jsx";
import SortIcon from "@mui/icons-material/Sort";
import { useState } from "react";
import "./filter.css";

const labelFor = (slug) =>
  slug.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function SearchBar({ selectedDatasets, onChange }) {
  return (
    <FeatureFilter selectedDatasets={selectedDatasets} onChange={onChange} />
  );
}

function FeatureFilter({ selectedDatasets, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="feature-filter">
      <button
        className="feature-filter-trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls="feature-filter-options"
        onClick={() => setIsOpen((open) => !open)}
      >
        <SortIcon />
        <span>Filter by feature type</span>
        {selectedDatasets.length > 0 && (
          <span className="feature-filter-count">
            {selectedDatasets.length}
          </span>
        )}
      </button>
      {isOpen && (
        <fieldset
          className="feature-filter-options"
          id="feature-filter-options"
        >
          {DATASETS.map((dataset) => (
            <label className="feature-filter-option" key={dataset.slug}>
              <input
                type="checkbox"
                checked={selectedDatasets.includes(dataset.slug)}
                onChange={() => onChange(dataset.slug)}
              />
              <img src={dataset.icon} alt="" />
              <span>{dataset.label ?? labelFor(dataset.slug)}</span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}
