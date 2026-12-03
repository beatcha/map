import { useState } from "react";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";

export function SavePlaceButton({ selection, name }) {
  const [message, setMessage] = useState("");

  async function savePlace() {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setMessage("Log in to save places");
      return;
    }

    try {
      const response = await fetch("/api/savedPlaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          featureId: `${selection.dataset}:${selection.featureId}`,
          name,
          feature: selection.feature,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save place");
      setMessage("Place saved");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <>
      <button className="feature-card-action" type="button" onClick={savePlace}>
        <BookmarkBorderIcon fontSize="small" />
        Save place
      </button>
      {message && (
        <p className="feature-card-status" role="status">
          {message}
        </p>
      )}
    </>
  );
}
