import { useState } from "react";
import Vault from "./pages/Vault";
import Generator from "./pages/Generator";
import Settings from "./pages/Settings";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [activeTab, setActiveTab] = useState("Vault");

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "#1e1e1e", color: "#f0f0f0", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}>
      {/* macOS Sidebar */}
      <div style={{ width: "220px", backgroundColor: "#252526", borderRight: "1px solid #333", display: "flex", flexDirection: "column", padding: "12px 0" }}>
        {/* macOS Window Controls */}
        <div style={{ display: "flex", gap: "8px", padding: "0 16px 16px 16px" }}>
          <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#ff5f56" }}></div>
          <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#ffbd2e" }}></div>
          <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "#27c93f" }}></div>
        </div>

        <div style={{ fontSize: "11px", fontWeight: "600", color: "#858585", padding: "0 16px 8px 16px", letterSpacing: "0.5px" }}>PASSWORDS</div>
        <button
          onClick={() => setActiveTab("Vault")}
          style={{
            background: activeTab === "Vault" ? "#37373d" : "transparent",
            color: activeTab === "Vault" ? "#ffffff" : "#cccccc",
            border: "none",
            textAlign: "left",
            padding: "8px 16px",
            fontSize: "13px",
            cursor: "pointer",
            borderRadius: "6px",
            margin: "0 8px"
          }}
        >
          🔐 My Vault
        </button>
        <button
          onClick={() => setActiveTab("Generator")}
          style={{
            background: activeTab === "Generator" ? "#37373d" : "transparent",
            color: activeTab === "Generator" ? "#ffffff" : "#cccccc",
            border: "none",
            textAlign: "left",
            padding: "8px 16px",
            fontSize: "13px",
            cursor: "pointer",
            borderRadius: "6px",
            margin: "0 8px"
          }}
        >
          ⚙️ Generator
        </button>
        <button
          onClick={() => setActiveTab("Dashboard")}
          style={{
            background: activeTab === "Dashboard" ? "#37373d" : "transparent",
            color: activeTab === "Dashboard" ? "#ffffff" : "#cccccc",
            border: "none",
            textAlign: "left",
            padding: "8px 16px",
            fontSize: "13px",
            cursor: "pointer",
            borderRadius: "6px",
            margin: "0 8px"
          }}
        >
          📊 Dashboard
        </button>
        <button
          onClick={() => setActiveTab("Settings")}
          style={{
            background: activeTab === "Settings" ? "#37373d" : "transparent",
            color: activeTab === "Settings" ? "#ffffff" : "#cccccc",
            border: "none",
            textAlign: "left",
            padding: "8px 16px",
            fontSize: "13px",
            cursor: "pointer",
            borderRadius: "6px",
            margin: "0 8px"
          }}
        >
          🛠️ Settings
        </button>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: "#1e1e1e", overflowY: "auto", padding: "24px" }}>
        {activeTab === "Vault" && <Vault />}
        {activeTab === "Generator" && <Generator />}
        {activeTab === "Dashboard" && <Dashboard />}
        {activeTab === "Settings" && <Settings />}
      </div>
    </div>
  );
}
