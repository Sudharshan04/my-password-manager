import { useState } from "react";

export default function Vault({ databases, entries, activeDbId, onDeleteEntry }) {
  const [revealed, setRevealed] = useState({});
  const [copied, setCopied] = useState({});
  const [search, setSearch] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const activeDb = databases.find((d) => d.id === activeDbId);

  const handleDelete = async (entryId) => {
    if (deleteConfirmId === entryId) {
      setDeleteConfirmId(null);
      await onDeleteEntry(entryId);
    } else {
      setDeleteConfirmId(entryId);
    }
  };

  const copyToClipboard = async (text, id, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied((c) => ({ ...c, [`${id}-${field}`]: true }));
      setTimeout(() => setCopied((c) => ({ ...c, [`${id}-${field}`]: false })), 1200);
    } catch {
      /* clipboard unavailable */
    }
  };

  const filtered = entries.filter((e) => {
    const q = search.toLowerCase();
    return (
      (e.account || "").toLowerCase().includes(q) ||
      (e.username || "").toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
        <input
          style={{
            width: "200px", padding: "8px 12px", borderRadius: "6px",
            border: "1px solid #d0d0d0", fontSize: "13px",
            backgroundColor: "#ffffff", color: "#333333",
            boxSizing: "border-box", outline: "none"
          }}
          placeholder="Search accounts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{
          padding: "40px", textAlign: "center", color: "#999999"
        }}>
          <p style={{ fontSize: "40px", marginBottom: "8px" }}>🔐</p>
          <p style={{ color: "#666666", fontSize: "16px", fontWeight: "500" }}>
            {entries.length === 0 ? "No passwords stored" : "No results match your search."}
          </p>
          <p style={{ color: "#999999", fontSize: "13px", marginTop: "8px" }}>
            {entries.length === 0 ? "Use the right panel to add your first password." : ""}
          </p>
        </div>
      ) : (
        <div style={{ width: "100%" }}>
          {filtered.map((entry) => (
            <div key={entry.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 8px", borderBottom: "1px solid #e0e0e0",
              fontSize: "13px", backgroundColor: "#ffffff",
              cursor: "default"
            }}>
              <div style={{ flex: 1, paddingRight: "12px", fontWeight: "500", color: "#333333" }}>
                {entry.account}
              </div>
              <div style={{ flex: 1, paddingRight: "12px", fontSize: "12px", color: "#666666", fontFamily: "ui-monospace, Menlo, monospace" }}>
                {entry.username || "—"}
              </div>
              <div style={{ flex: 1, paddingRight: "12px", fontSize: "12px", color: "#333333" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>
                    {revealed[entry.id] ? entry.password : "••••••••••••"}
                  </span>
                  <button
                    onClick={() => setRevealed((r) => ({ ...r, [entry.id]: !r[entry.id] }))}
                    style={{
                      backgroundColor: "#ffffff", border: "1px solid #d0d0d0",
                      borderRadius: "5px", padding: "3px 9px",
                      fontSize: "11px", cursor: "pointer", color: "#333333"
                    }}
                  >
                    {revealed[entry.id] ? "Hide" : "Show"}
                  </button>
                  <button
                    onClick={() => copyToClipboard(entry.password, entry.id, "p")}
                    style={{
                      backgroundColor: "#ffffff", border: "1px solid #d0d0d0",
                      borderRadius: "5px", padding: "3px 9px",
                      fontSize: "11px", cursor: "pointer", color: "#333333"
                    }}
                  >
                    {copied[`${entry.id}-p`] ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
              <div style={{ width: "70px", textAlign: "right" }}>
                <button
                  onClick={() => handleDelete(entry.id)}
                  style={{
                    backgroundColor: "#ffffff", border: "1px solid #d0d0d0",
                    borderRadius: "5px", padding: "4px 10px",
                    fontSize: "11px", cursor: "pointer", color: "#333333"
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
