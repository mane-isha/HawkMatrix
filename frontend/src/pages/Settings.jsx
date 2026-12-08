
import React, { useState } from "react";
import { User, Bell, Shield, Database, Save } from "lucide-react";

function Settings() {
  const [adminName, setAdminName] = useState("Station Security Administrator");
  const [email, setEmail] = useState("admin@hawkmatrix.com");

  const [notifications, setNotifications] = useState({
    newIncident: true,
    criticalAlert: true,
    cameraOffline: true,
    crowdCongestion: true,
    dailyReport: false,
  });

  const handleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSave = () => {
    alert("Demo railway security settings saved successfully!");
  };

  return (
    <div className="page-container">
      <div className="top-header">
        <div>
          <h1>Railway Security Settings</h1>
          <p>
            Manage administrator preferences and railway station
            security system settings
          </p>
        </div>
        <div className="admin-profile">ADMIN</div>
      </div>

      <div className="settings-grid">
        {/* Administrator Profile */}
        <div className="settings-card">
          <div className="settings-title">
            <User />
            <h3>Administrator Profile</h3>
          </div>

          <label>Admin Name</label>
          <input
            className="settings-input"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
          />

          <label>Email Address</label>
          <input
            className="settings-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Notification Preferences */}
        <div className="settings-card">
          <div className="settings-title">
            <Bell />
            <h3>Railway Security Notifications</h3>
          </div>

          {[
            ["newIncident", "New railway incident reported"],
            ["criticalAlert", "Critical security alerts"],
            ["cameraOffline", "Station camera goes offline"],
            ["crowdCongestion", "Platform crowd congestion"],
            ["dailyReport", "Daily railway security report"],
          ].map(([key, label]) => (
            <label className="notification-option" key={key}>
              <span>{label}</span>
              <input
                type="checkbox"
                checked={notifications[key]}
                onChange={() => handleNotification(key)}
              />
            </label>
          ))}
        </div>

        {/* Security Information */}
        <div className="settings-card">
          <div className="settings-title">
            <Shield />
            <h3>Security Information</h3>
          </div>

          <div className="settings-info-row">
            <span>System</span>
            <strong>HawkMatrix AI</strong>
          </div>

          <div className="settings-info-row">
            <span>System Type</span>
            <strong>Railway Station Security</strong>
          </div>

          <div className="settings-info-row">
            <span>Access Role</span>
            <strong>Administrator</strong>
          </div>

          <div className="settings-info-row">
            <span>Access Status</span>
            <strong className="settings-online">Admin Access</strong>
          </div>
        </div>

        {/* System Information */}
        <div className="settings-card">
          <div className="settings-title">
            <Database />
            <h3>System Information</h3>
          </div>

          <div className="settings-info-row">
            <span>Application</span>
            <strong>HawkMatrix AI</strong>
          </div>

          <div className="settings-info-row">
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>

          <div className="settings-info-row">
            <span>Dashboard</span>
            <strong>Railway Admin Panel</strong>
          </div>

          <div className="settings-info-row">
            <span>Monitoring</span>
            <strong>Railway Station</strong>
          </div>
        </div>
      </div>

      <button className="settings-save-btn" onClick={handleSave}>
        <Save size={18} />
        Save Settings
      </button>
    </div>
  );
}

export default Settings;
