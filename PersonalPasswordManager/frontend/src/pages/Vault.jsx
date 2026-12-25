import { useState, useEffect } from "react";

export default function Vault() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = () => {
    window.api.getAllEntries().then((entries) => {
      setEntries(entries);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleDelete = async (id) => {
    const success = await window.api.deleteEntry(id);
    if (success) {
      fetchEntries();
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a small toast notification here
  };

  if (loading) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h1 style={{ fontWeight: "400", fontSize: "28px" }}>Vault</h1>
        <p style={{ opacity: 0.6 }}>Loading passwords...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontWeight: "400", fontSize: "28px", margin: 0 }}>Vault</h1>
        <div style={{ fontSize: "12px", color: "#858585" }}>{entries.length} items</div>
      </div>

      {entries.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px", opacity: 0.5 }}>
          <p style={{ fontSize: "40px", marginBottom: "8px" }}>📁</p>
          <p>No passwords stored yet. Go to Generator to create one!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1px", backgroundColor: "#333", borderRadius: "8px", overflow: "hidden", border: "1px solid #333" }}>
          {entries.map((entry) => (
            <div
              key={entry.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                backgroundColor: "#252526",
                transition: "background 0.2s"
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontWeight: "500", fontSize: "14px", marginBottom: "2px" }}>
                  {entry.title || "Untitled"}
                </span>
                <span style={{ fontSize: "12px", color: "#858585", fontFamily: "monospace" }}>
                  ••••••••••••••••
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={() => copyToClipboard(entry.password)}
                  style={{
                    backgroundColor: "#007aff",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    padding: "4px 12px",
                    fontSize: "12px",
                    cursor: "pointer"
                  }}
                >
                  Copy
                </button>
                <button
                  onClick={() => handleDelete(entry.id)}
                  style={{
                    backgroundColor: "transparent",
                    color: "#ff453a",
                    border: "1px solid #ff453a",
                    borderRadius: "4px",
                    padding: "4px 12px",
                    fontSize: "12px",
                    cursor: "pointer"
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
