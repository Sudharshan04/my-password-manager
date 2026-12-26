import { useState, useEffect } from "react";

export default function Login({ onLogin, onCreateDatabase }) {
  const [databases, setDatabases] = useState([]);
  const [selectedDb, setSelectedDb] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    window.api.listDatabases().then((dbs) => {
      setDatabases(dbs);
      if (dbs.length === 0) setShowCreate(true);
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    const result = await window.api.unlockDatabase(selectedDb, password);
    if (result.ok) {
      onLogin({ dbId: selectedDb, entries: result.entries });
    } else {
      setError(result.error || "Login failed");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!newName.trim()) {
      setCreateError("Please enter a database name");
      return;
    }
    if (newPassword.length < 4) {
      setCreateError("Master password must be at least 4 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setCreateError("Passwords do not match");
      return;
    }
    const result = await window.api.createDatabase(newName.trim(), newPassword);
    if (result.ok) {
      const unlockResult = await window.api.unlockDatabase(result.id, newPassword);
      if (unlockResult.ok) {
        onLogin({ dbId: result.id, entries: unlockResult.entries });
      }
    } else {
      setCreateError(result.error || "Could not create database");
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1px solid rgba(0,0,0,0.12)",
    backgroundColor: "rgba(255,255,255,0.9)",
    fontSize: "14px",
    color: "#1d1d1f",
    outline: "none",
  };

  const labelStyle = {
    display: "block",
    fontSize: "12px",
    color: "#6e6e73",
    marginBottom: "4px",
    fontWeight: "500",
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      backgroundColor: "#fafafa",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
      padding: "24px"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "440px",
        padding: "36px",
        backgroundColor: "rgba(255,255,255,0.9)",
        borderRadius: "20px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        border: "1px solid rgba(225,225,225,0.7)",
        backdropFilter: "blur(20px)"
      }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "40px", marginBottom: "8px" }}>🔐</div>
          <h1 style={{ fontSize: "24px", fontWeight: "600", color: "#1d1d1f", marginBottom: "4px" }}>
            Password Manager
          </h1>
          <p style={{ fontSize: "13px", color: "#6e6e73" }}>
            {showCreate
              ? "Create your first encrypted database"
              : "Select a database and enter its master password"}
          </p>
        </div>

        {!showCreate && (
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Database</label>
              <select
                style={{ ...inputStyle, padding: "10px 12px" }}
                value={selectedDb}
                onChange={(e) => setSelectedDb(e.target.value)}
              >
                <option value="">Select a database…</option>
                {databases.map((db) => (
                  <option key={db.id} value={db.id}>
                    {db.name} ({db.entryCount} entries)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Master Password</label>
              <input
                type="password"
                style={inputStyle}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter database password"
                required
              />
            </div>
            {error && (
              <p style={{ color: "#c0392b", fontSize: "12px", textAlign: "center", margin: 0 }}>{error}</p>
            )}
            <button
              type="submit"
              disabled={!selectedDb || !password}
              style={{
                backgroundColor: selectedDb && password ? "#d97757" : "rgba(217,119,87,0.4)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                padding: "12px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: selectedDb && password ? "pointer" : "not-allowed"
              }}
            >
              Unlock
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              style={{
                backgroundColor: "transparent",
                color: "#6e6e73",
                border: "none",
                fontSize: "12px",
                cursor: "pointer",
                textDecoration: "underline",
                padding: "4px"
              }}
            >
              + Create a new database
            </button>
          </form>
        )}

        {showCreate && (
          <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Database Name</label>
              <input
                type="text"
                style={inputStyle}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., My Personal Vault"
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Master Password</label>
              <input
                type="password"
                style={inputStyle}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Choose a strong password"
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Confirm Master Password</label>
              <input
                type="password"
                style={inputStyle}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat the password"
                required
              />
            </div>
            {createError && (
              <p style={{ color: "#c0392b", fontSize: "12px", textAlign: "center", margin: 0 }}>{createError}</p>
            )}
            <button
              type="submit"
              style={{
                backgroundColor: "#d97757",
                color: "white",
                border: "none",
                borderRadius: "10px",
                padding: "12px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer"
              }}
            >
              Create & Unlock
            </button>
            {databases.length > 0 && (
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                style={{
                  backgroundColor: "transparent",
                  color: "#6e6e73",
                  border: "none",
                  fontSize: "12px",
                  cursor: "pointer",
                  textDecoration: "underline",
                  padding: "4px"
                }}
              >
                ← Back to database list
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
