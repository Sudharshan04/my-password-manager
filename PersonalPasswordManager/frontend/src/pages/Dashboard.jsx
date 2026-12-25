export default function Dashboard() {
  return (
    <div style={{ padding: "48px 24px" }}>
      <h1 style={{ fontWeight: "400", fontSize: "32px", marginBottom: "16px", color: "#e5e5e7" }}>
        Personal Password Manager
      </h1>
      <p style={{ fontSize: "16px", color: "#858585", lineHeight: "1.5" }}>
        A local vault to store and generate secure passwords, keeping your data safely on your Mac.
      </p>
      <ul style={{ marginTop: "24px", color: "#858585" }}>
        <li style={{ fontSize: "14px", marginBottom: "8px" }}>
          ✨ Generate secure passwords at the click of a button
        </li>
        <li style={{ fontSize: "14px", marginBottom: "8px" }}>
          🔒 All data stored locally — never leaves your machine
        </li>
        <li style={{ fontSize: "14px", marginBottom: "8px" }}>
          🔐 Military-grade encryption using AES-256
        </li>
      </ul>
    </div>
  );
}
