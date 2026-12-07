import { useState } from "react";
import "./account-page.css";

export function AccountPage() {
  // Restore the lightweight sign-in state saved in this browser
  const [user, setUser] = useState(() => {
    // Initialise once from saved browser state so refreshes preserve sign-in display
    const id = localStorage.getItem("userId");
    return id ? { id, username: localStorage.getItem("username") || "" } : null;
  });
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Login or registration details get sent to server
  async function handleSubmit(event) {
    // Prevent a browser page reload and lock the form while the request is pending
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      // The API returns account details on success and an error message on failure
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in");

      // Only keep needed fields in local storage
      localStorage.setItem("userId", result.id);
      localStorage.setItem("username", result.username);
      setUser(result);
      setPassword("");
      setMessage(mode === "register" ? "Account created" : "Signed in");
    } catch (error) {
      setMessage(error.message || "Could not connect to the server");
    } finally {
      // Re-enable submit whether the request succeeded or failed
      setBusy(false);
    }
  }

  // Clear the browser's local account cache
  function logOut() {
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    setUser(null);
    setMessage("Signed out");
  }

  return (
    <section className="account-page" aria-labelledby="account-page-title">
      <div className="account-page-content">
        <h1 id="account-page-title">Account</h1>

        {user ? (
          <section
            className="account-settings"
            aria-labelledby="account-settings-title"
          >
            <h2 id="account-settings-title">Settings</h2>
            <p>
              Signed in as <strong>{user.username}</strong>
            </p>
            <button
              className="account-page-button"
              type="button"
              onClick={logOut}
            >
              Log out
            </button>
          </section>
        ) : (
          <section
            className="account-settings"
            aria-labelledby="account-settings-title"
          >
            <h2 id="account-settings-title">Sign in to your account</h2>
            <div
              className="account-page-tabs"
              role="group"
              aria-label="Account action"
            >
              <button
                type="button"
                aria-pressed={mode === "login"}
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                Log in
              </button>
              <button
                type="button"
                aria-pressed={mode === "register"}
                onClick={() => {
                  setMode("register");
                  setMessage("");
                }}
              >
                Create account
              </button>
            </div>
            <form className="account-page-form" onSubmit={handleSubmit}>
              <label>
                Username
                <input
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>
              <button
                className="account-page-button"
                type="submit"
                disabled={busy}
              >
                {busy
                  ? "Please wait…"
                  : mode === "login"
                    ? "Log in"
                    : "Create account"}
              </button>
            </form>
          </section>
        )}
        {message && (
          <p className="account-page-message" role="status">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
