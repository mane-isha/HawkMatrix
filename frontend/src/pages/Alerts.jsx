
import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { supabase } from "../lib/supabase";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch actual railway security alerts from Supabase
  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("alerts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setAlerts(data || []);
    } catch (err) {
      console.error("Alerts fetching error:", err);
      setError(err.message || "Unable to load security alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  // Update alert status in Supabase
  const updateAlert = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setError("");

      const { error } = await supabase
        .from("alerts")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      await fetchAlerts();
    } catch (err) {
      console.error("Alert update error:", err);
      setError(err.message || "Unable to update security alert.");
    } finally {
      setUpdatingId(null);
    }
  };

  const newAlerts = alerts.filter(
    (a) => a.status === "new"
  ).length;

  const acknowledged = alerts.filter(
    (a) => a.status === "acknowledged"
  ).length;

  const resolved = alerts.filter(
    (a) => a.status === "resolved"
  ).length;

  const cancelled = alerts.filter(
    (a) => a.status === "cancelled"
  ).length;

  return (
    <div className="dashboard-content">
      <header className="top-header">
        <div>
          <h1>Railway Security Alerts</h1>
          <p>
            Monitor and manage railway station security alerts
          </p>
        </div>
      </header>

      {error && <p className="login-error">{error}</p>}

      <div className="incident-summary">
        <div className="panel">
          <span>Total Security Alerts</span>
          <h2>{loading ? "..." : alerts.length}</h2>
        </div>

        <div className="panel">
          <span>New Alerts</span>
          <h2>{loading ? "..." : newAlerts}</h2>
        </div>

        <div className="panel">
          <span>Acknowledged</span>
          <h2>{loading ? "..." : acknowledged}</h2>
        </div>

        <div className="panel">
          <span>Resolved</span>
          <h2>{loading ? "..." : resolved}</h2>
        </div>
      </div>

      <section className="panel incidents-panel">
        <div className="panel-heading">
          <div>
            <h2>
              <Bell size={19} /> All Railway Security Alerts
            </h2>

            <p className="panel-subtitle">
              Security alerts retrieved from Supabase database
            </p>
          </div>

          <span className="live-label">● LIVE DATA</span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Alert Message</th>
                <th>Station Location</th>
                <th>Severity</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading railway security alerts...</td>
                </tr>
              ) : alerts.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    No railway security alerts found in database.
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => {
                  const status = alert.status || "new";
                  const severity = alert.risk_level || "Unknown";

                  return (
                    <tr key={alert.id}>
                      <td>
                        {String(alert.id).slice(0, 8).toUpperCase()}
                      </td>

                      <td>
                        {alert.message || alert.title || "Security alert"}
                      </td>

                      <td>
                        {alert.address ||
                          alert.location ||
                          "Station location"}
                      </td>

                      <td>
                        <span
                          className={`severity-tag ${severity.toLowerCase()}`}
                        >
                          {severity}
                        </span>
                      </td>

                      <td>
                        {alert.created_at
                          ? new Date(alert.created_at).toLocaleString()
                          : "—"}
                      </td>

                      <td>
                        <span className="status-tag">
                          {status}
                        </span>
                      </td>

                      <td>
                        {status === "new" && (
                          <button
                            className="alert-action"
                            disabled={updatingId === alert.id}
                            onClick={() =>
                              updateAlert(alert.id, "acknowledged")
                            }
                          >
                            {updatingId === alert.id
                              ? "Updating..."
                              : "Acknowledge"}
                          </button>
                        )}

                        {status === "acknowledged" && (
                          <button
                            className="alert-action resolve"
                            disabled={updatingId === alert.id}
                            onClick={() =>
                              updateAlert(alert.id, "resolved")
                            }
                          >
                            {updatingId === alert.id
                              ? "Updating..."
                              : "Resolve"}
                          </button>
                        )}

                        {status === "resolved" && (
                          <span className="resolved-label">
                            <CheckCircle size={14} /> Completed
                          </span>
                        )}

                        {status === "cancelled" && (
                          <span className="resolved-label">
                            Cancelled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="panel-subtitle">
          Alert information is displayed from the connected database.
          Actual security detection depends on connected monitoring systems.
        </p>
      </section>
    </div>
  );
}

export default Alerts;
