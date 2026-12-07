import { useEffect, useState } from "react";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";

export function SavePlaceButton({ selection, name }) {
  const [isSaved, setIsSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const userId = localStorage.getItem("userId");
  // Include the dataset slug because IDs can overlap between source datasets
  const featureId = `${selection.dataset}:${selection.featureId}`;

  // Check the user's saved list whenever the selected feature changes
  useEffect(() => {
    let cancelled = false;
    // Reset stale selection state before checking the selected feature
    setIsSaved(false);
    setMessage("");
    if (!userId) return;

    // Encode the identifier
    fetch(`/api/savedPlaces/${encodeURIComponent(userId)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not check saved places");
        return response.json();
      })
      .then((places) => {
        if (!cancelled) {
          setIsSaved(places.some((place) => place.feature_id === featureId));
        }
      })
      .catch(() => {
        if (!cancelled) setMessage("Could not check saved places");
      });

    return () => {
      cancelled = true;
    };
  }, [userId, featureId]);

  // Move to persistent storeage or delete this feature through the API and then update button state
  async function toggleSaved() {
    if (!userId) {
      setMessage("Log in to save places");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      // Send a delete for an existing favourite, otherwise create a saved snapshot
      const response = isSaved
        ? await fetch(
            `/api/savedPlaces/${encodeURIComponent(userId)}/${encodeURIComponent(featureId)}`,
            {
              method: "DELETE",
            },
          )
        : await fetch("/api/savedPlaces", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId,
              featureId,
              name,
              feature: selection.feature,
              coordinates: selection.coordinates,
            }),
          });

      // Keep the current UI state if the server rejected the requested change
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not update saved place");
      }

      setIsSaved(!isSaved);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="feature-card-save-control">
      <button
        className={`feature-card-action${isSaved ? " is-saved" : ""}`}
        type="button"
        onClick={toggleSaved}
        disabled={busy}
        aria-pressed={isSaved}
      >
        {isSaved ? (
          <BookmarkIcon fontSize="small" />
        ) : (
          <BookmarkBorderIcon fontSize="small" />
        )}
        {isSaved ? "Saved" : "Save place"}
      </button>
      {message && (
        <p className="feature-card-status" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
