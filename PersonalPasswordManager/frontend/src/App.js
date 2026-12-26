import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Vault from "./pages/Vault";
import Generator from "./pages/Generator";
import ResetPassword from "./pages/ResetPassword";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeDbId, setActiveDbId] = useState(null);
  const [databases, setDatabases] = useState([]);
  const [entries, setEntries] = useState([]);
  const [activeSection, setActiveSection] = useState("Passwords");

  useEffect(() => {
    if (isLoggedIn) {
      window.api.listDatabases().then((dbs) => setDatabases(dbs));
    }
  }, [isLoggedIn, activeDbId]);

  const handleLogin = ({ dbId, entries: dbEntries }) => {
    setIsLoggedIn(true);
    setActiveDbId(dbId);
    setEntries(dbEntries || []);
    setActiveSection("Passwords");
  };

  const handleLogout = () => {
    if (activeDbId) {
      window.api.lockDatabase(activeDbId).then(() => {
        setActiveDbId(null);
      });
    }
    setIsLoggedIn(false);
    setActiveDbId(null);
    setEntries([]);
  };

  const handleCreateDatabase = async (name, password) => {
    const result = await window.api.createDatabase(name, password);
    if (result.ok) {
      const unlockResult = await window.api.unlockDatabase(result.id, password);
      if (unlockResult.ok) {
        handleLogin({ dbId: result.id, entries: unlockResult.entries });
      }
    }
  };

  const handleAddEntry = async (entry) => {
    if (!activeDbId) return;
    const result = await window.api.addEntry(activeDbId, entry);
    if (result.ok) {
      setEntries(result.entries || []);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (!activeDbId) return;
    const result = await window.api.deleteEntry(activeDbId, entryId);
    if (result.ok) {
      setEntries(result.entries || []);
    }
  };

  const activeDb = databases.find((d) => d.id === activeDbId);

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} onCreateDatabase={handleCreateDatabase} />;
  }

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      width: "100vw",
      backgroundColor: "#fafafa",
      color: "#333333",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
      margin: 0,
      padding: 0
    }}>
      {/* Header */}
      <header style={{
        height: "44px",
        borderBottom: "1px solid #e0e0e0",
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        backgroundColor: "#ffffff"
      }}>
        <span style={{ fontSize: "16px", fontWeight: "600", color: "#333333" }}>
          Personal Password Manager
        </span>
        <span style={{ fontSize: "12px", color: "#666666", marginLeft: "20px" }}>
          {activeDb ? `📁 ${activeDb.name}` : "No database"}
        </span>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#f5f5f5",
            color: "#333333",
            border: "1px solid #d0d0d0",
            borderRadius: "6px",
            padding: "6px 12px",
            fontSize: "12px",
            cursor: "pointer",
            marginLeft: "auto"
          }}
        >
          Logout
        </button>
      </header>

      <div style={{
        display: "flex",
        flex: 1,
        overflow: "hidden"
      }}>
        {/* Left: Nav Bar - 3 sections */}
        <nav style={{
          width: "200px",
          flexShrink: 0,
          backgroundColor: "#ffffff",
          borderRight: "1px solid #e0e0e0",
          padding: "20px 12px"
        }}>
          <div style={{
            fontSize: "11px", fontWeight: "600", color: "#999999",
            marginBottom: "16px", letterSpacing: "0.5px"
          }}>
            VAULT
          </div>
          <button
            onClick={() => setActiveSection("Passwords")}
            style={{
              width: "100%", backgroundColor: activeSection === "Passwords" ? "#333333" : "transparent",
              color: activeSection === "Passwords" ? "#ffffff" : "#333333",
              border: "none",
              padding: "10px 14px",
              fontSize: "13px", fontWeight: "500",
              cursor: "pointer", marginBottom: "6px",
              textAlign: "left", borderRadius: "6px"
            }}
          >
            🔐 Passwords
          </button>
          <button
            onClick={() => setActiveSection("Trash")}
            style={{
              width: "100%", backgroundColor: activeSection === "Trash" ? "#333333" : "transparent",
              color: activeSection === "Trash" ? "#ffffff" : "#333333",
              border: "none",
              padding: "10px 14px",
              fontSize: "13px", fontWeight: "500",
              cursor: "pointer", marginBottom: "6px",
              textAlign: "left", borderRadius: "6px"
            }}
          >
            🗑️ Trash
          </button>
          <button
            onClick={() => setActiveSection("Reset")}
            style={{
              width: "100%", backgroundColor: activeSection === "Reset" ? "#333333" : "transparent",
              color: activeSection === "Reset" ? "#ffffff" : "#333333",
              border: "none",
              padding: "10px 14px",
              fontSize: "13px", fontWeight: "500",
              cursor: "pointer", marginBottom: "0",
              textAlign: "left", borderRadius: "6px"
            }}
          >
            🔑 Reset Password
          </button>
        </nav>

        {/* Middle: Content Area */}
        <main style={{ flex: 1, overflowY: "auto", backgroundColor: "#fafafa", padding: "24px" }}>
          {activeSection === "Passwords" && (
            <div style={{ maxWidth: "800px" }}>
              <div style={{ marginBottom: "20px" }}>
                <span style={{ fontSize: "20px", fontWeight: "600", color: "#333333" }}>
                  {activeDb?.name || "Vault"}
                </span>
              </div>
              <Vault databases={databases} entries={entries} activeDbId={activeDbId} onDeleteEntry={handleDeleteEntry} />
            </div>
          )}
          {activeSection === "Trash" && (
            <div style={{ maxWidth: "800px" }}>
              <span style={{ fontSize: "20px", fontWeight: "600", color: "#333333", marginBottom: "16px" }}>
                Trash
              </span>
              <p style={{ color: "#666666", marginBottom: "8px" }}>
                Deleted entries appear here temporarily.
              </p>
            </div>
          )}
          {activeSection === "Reset" && (
            <div style={{ maxWidth: "440px" }}>
              <ResetPassword activeDbId={activeDbId} onReset={async (newPassword) => {
                const ok = await window.api.resetDatabasePassword(activeDbId, newPassword);
                return ok;
              }} />
            </div>
          )}
        </main>

        {/* Right: Generator */}
        <div style={{ width: "300px", padding: "24px", borderLeft: "1px solid #e0e0e0" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#333333", margin: "0 0 16px 0" }}>
            Generate Password
          </h3>
          <Generator activeDbId={activeDbId} onAddEntry={handleAddEntry} />
        </div>
      </div>
    </div>
  );
}
