import { useState } from "react";
import { generatePassword, storePassword } from "../services/api";

export default function Generator() {
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [length, setLength] = useState(16);
  const [storing, setStoring] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleGenerate = async () => {
    const pwd = await generatePassword({ length: Number(length) });
    setPassword(pwd);
    setSuccess(false);
  };

  const handleStore = async (e) => {
    e.preventDefault();
    if (!password) return;
    setStoring(true);
    try {
      await storePassword({ password, title: title || "Generated Password" });
      setSuccess(true);
      setTitle("");
    } catch (error) {
      console.error("Failed to store password:", error);
    } finally {
      setStoring(false);
    }
  };

  return (
    <div style={{ maxWidth: "480px" }}>
      <h1 style={{ fontWeight: "400", fontSize: "28px", marginBottom: "24px" }}>Password Generator</h1>

      <div style={{ backgroundColor: "#252526", padding: "20px", borderRadius: "8px", border: "1px solid #333", marginBottom: "20px" }}>
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", fontSize: "12px", color: "#858585", marginBottom: "6px" }}>Length: {length}</label>
          <input
            type="range"
            min="8"
            max="32"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        <button
          onClick={handleGenerate}
          style={{
            backgroundColor: "#007aff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            padding: "8px 16px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
            width: "100%"
          }}
        >
          Generate New Password
        </button>

        {password && (
          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ padding: "10px", backgroundColor: "#1e1e1e", borderRadius: "6px", fontFamily: "monospace", fontSize: "16px", textAlign: "center", border: "1px solid #444" }}>
              {password}
            </div>

            <form onSubmit={handleStore} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <input
                type="text"
                placeholder="Account Title (e.g. GitHub, Apple ID)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  padding: "8px 12px",
                  borderRadius: "6px",
                  border: "1px solid #444",
                  backgroundColor: "#1e1e1e",
                  color: "white",
                  fontSize: "13px"
                }}
              />
              <button
                type="submit"
                disabled={storing}
                style={{
                  backgroundColor: "#34c759",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 16px",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer"
                }}
              >
                {storing ? "Saving..." : "Save to Vault"}
              </button>
            </form>
            {success && <p style={{ color: "#34c759", fontSize: "12px", textAlign: "center", margin: 0 }}>Successfully saved to vault!</p>}
          </div>
        )}
      </div>
    </div>
  );
}
