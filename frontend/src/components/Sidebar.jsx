
import React from "react";
import {
  LayoutDashboard,
  Camera,
  ShieldAlert,
  AlertTriangle,
  Bell,
  BarChart3,
  Settings,
  Video,
  Shield,
  Map
} from "lucide-react";

import { NavLink } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const menuItems = [
    { name: "Railway Station Map", path: "/map", icon: <Map /> },
    { name: "Dashboard Overview", path: "/", icon: <LayoutDashboard /> },
    { name: "Station CCTV Monitoring", path: "/cctv", icon: <Camera /> },
    { name: "Crowd & Risk Monitoring", path: "/risk", icon: <ShieldAlert /> },
    { name: "Incident Management", path: "/incidents", icon: <AlertTriangle /> },
    { name: "Railway Security Alerts", path: "/alerts", icon: <Bell /> },
    { name: "Analytics & Reports", path: "/analytics", icon: <BarChart3 /> },
    { name: "Station Camera Management", path: "/cameras", icon: <Video /> },
    { name: "Settings", path: "/settings", icon: <Settings /> },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Shield size={30} />
        <div>
          <h2>HawkMatrix AI</h2>
          <span>RAILWAY SECURITY</span>
        </div>
      </div>

      <div className="sidebar-heading">MAIN MENU</div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            to={item.path}
            key={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="status-dot"></div>
        <span>AI System Online</span>
      </div>
    </aside>
  );
}

export default Sidebar;
