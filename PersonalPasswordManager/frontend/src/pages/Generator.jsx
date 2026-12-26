import { useState } from "react";
import { generatePassword } from "../services/api";

export default function Generator({ activeDbId, onAddEntry }) {
  const [password, setPassword] = useState("");
  const [account, setAccount] = useState("");
  const [username, setUsername] = useState("");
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
    if (!account || !password || !activeDbId) return;
    setStoring(true);
    try {
      await onAddEntry({
        account,
        username,
        password,
      });
      setSuccess(true);
      setStoring(false);
      setAccount("");
      setUsername("");
      setPassword("");
      setSuccess(false);
    } catch (error) {
      console.error("Failed to store password:", error);
      setStoring(false);
    }
  };

  return (
    <div style={{
      width: "100%",
      display: "flex",
      flexDirection: "column",
      gap: "10px"
    }}>

      <label style={{ fontSize: "12px", color: "#666666", display: "block", marginBottom: "4px" }}>
        Account
      </label>
      <input
        style={{
          width: "100%", padding: "9px", borderRadius: "6px",
          border: "1px solid #d0d0d0", fontSize: "13px",
          backgroundColor: "#ffffff", color: "#333333",
          boxSizing: "border-box"
        }}
        value={account}
        onChange={(e) => setAccount(e.target.value)}
        placeholder="GitHub"
        required
      />

      <label style={{ fontSize: "12px", color: "#666666", display: "block", marginBottom: "4px", marginTop: "12px" }}>
        Username
      </label>
      <input
        style={{
          width: "100%", padding: "9px", borderRadius: "6px",
          border: "1px solid #d0d0d0", fontSize: "13px",
          backgroundColor: "#ffffff", color: "#333333",
          boxSizing: "border-box"
        }}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="you@example.com"
      />

      <label style={{ fontSize: "12px", color: "#666666", display: "block", marginBottom: "4px", marginTop: "12px" }}>
        Length
      </label>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <input
          type="range"
          min="8"
          max="32"
          defaultValue={16}
          onChange={(e) => setLength(e.target.value)}
          style={{ flex: 1, height: "6px", cursor: "pointer" }}
        />
        <span style={{ fontSize: "12px", color: "#666666", minWidth: "25px", textAlign: "right" }}>
          {length}
        </span>
      </div>

      <button
        onClick={handleGenerate}
        style={{
          width: "100%", backgroundColor: "#ffffff", color: "#333333",
          border: "1px solid #d0d0d0", borderRadius: "6px",
          padding: "10px", fontSize: "13px", fontWeight: "500",
          cursor: "pointer", marginBottom: "14px"
        }}
      >
        Generate Password
      </button>

      {password && (
        <div style={{ width: "100%" }}>
          <label style={{ fontSize: "12px", color: "#666666", display: "block", marginBottom: "4px" }}>
            Generated Password
          </label>
          <div style={{
            padding: "12px", borderRadius: "6px",
            border: "1px solid #d0d0d0",
            fontFamily: "monospace", fontSize: "15px",
            textAlign: "center", color: "#333333",
            fontWeight: "500",
            marginBottom: "10px",
            wordBreak: "break-all",
            backgroundColor: "#ffffff"
          }}>
            {password}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {success && (
              <span style={{ fontSize: "12px", color: "#666666", fontWeight: "500" }}>
                ✅ Saved!
              </span>
            )}
            <button
              type="button"
              onClick={handleStore}
              disabled={storing || !activeDbId}
              style={{
                backgroundColor: "#333333", color: "#ffffff",
                border: "none", borderRadius: "6px",
                padding: "10px 16px", fontSize: "13px",
                fontWeight: "500", cursor: activeDbId ? "pointer" : "not-allowed",
                marginLeft: "auto"
              }}
            >
              {storing ? "Saving..." : "Save to Vault"}
            </button>
          </div>
        </div>
      )}

      {!activeDbId && (
        <div style={{
          padding: "12px", borderRadius: "6px",
          border: "1px solid #d0d0d0",
          textAlign: "center", color: "#999999", fontSize: "12px",
          marginTop: "10px", backgroundColor: "#f5f5f5"
        }}>
          Unlock a database first
        </div>
      )}
    </div>
  );
}
