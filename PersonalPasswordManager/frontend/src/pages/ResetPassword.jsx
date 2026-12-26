import { useState } from "react";

export default function ResetPassword({ activeDbId, onReset }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus({ success: false, message: "Passwords do not match." });
      return;
    }
    if (newPassword.length < 4) {
      setStatus({ success: false, message: "Password must be at least 4 characters." });
      return;
    }

    const ok = await onReset(newPassword);
    if (ok) {
      setStatus({ success: true, message: "Master password successfully updated!" });
      setNewPassword("");
      setConfirmPassword("");
    } else {
      setStatus({ success: false, message: "Failed to update master password." });
    }
  };

  return (
    <div style={{ width: "100%", padding: "0" }}>
      <h2 style={{ fontSize: "18px", fontWeight: "600", margin: "0 0 14px 0", color: "#333333" }}>
        Reset Master Password
      </h2>
      <form onSubmit={handleSubmit} style={{ width: "100%", display: "flex", flexDirection: "column", gap: "8px" }}>
        <label style={{ fontSize: "12px", color: "#666666", display: "block", marginBottom: "4px" }}>
          New Master Password
        </label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
          style={{
            width: "100%", padding: "9px", borderRadius: "6px",
            border: "1px solid #d0d0d0", fontSize: "13px",
            backgroundColor: "#ffffff", color: "#333333",
            boxSizing: "border-box", outline: "none"
          }}
          required
        />

        <label style={{ fontSize: "12px", color: "#666666", display: "block", marginBottom: "4px", marginTop: "12px" }}>
          Confirm New Master Password
        </label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repeat new password"
          style={{
            width: "100%", padding: "9px", borderRadius: "6px",
            border: "1px solid #d0d0d0", fontSize: "13px",
            backgroundColor: "#ffffff", color: "#333333",
            boxSizing: "border-box", outline: "none"
          }}
          required
        />

        {status && (
          <div style={{
            fontSize: "12px", padding: "8px", borderRadius: "6px",
            border: "1px solid #d0d0d0",
            backgroundColor: status.success ? "#f5f5f5" : "#ffffff",
            color: "#333333", textAlign: "center"
          }}>
            {status.message}
          </div>
        )}

        <button
          type="submit"
          style={{
            backgroundColor: "#333333", color: "#ffffff",
            border: "none", borderRadius: "6px",
            padding: "10px", fontSize: "13px", fontWeight: "500",
            cursor: "pointer", marginTop: "12px"
          }}
        >
          Update Master Password
        </button>
      </form>
    </div>
  );
}
