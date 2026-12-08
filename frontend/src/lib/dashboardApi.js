
import { supabase } from "./supabase";

export const getIncidents = async () => {
  const { data, error } = await supabase
    .from("incidents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
};


export const getDashboardStats = async () => {
  const [
    citizens,
    incidents,
    alerts,
    cameras
  ] = await Promise.all([
    supabase.from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "citizen"),

    supabase.from("incidents")
      .select("*", { count: "exact", head: true }),

    supabase.from("alerts")
      .select("status"),

    supabase.from("cameras")
      .select("status")
  ]);

  const results = [citizens, incidents, alerts, cameras];
  const failed = results.find((result) => result.error);

  if (failed) throw failed.error;

  const alertRows = alerts.data || [];
  const cameraRows = cameras.data || [];

  console.log("Camera data from Supabase:", cameras.data);
console.log("Camera query error:", cameras.error);

  return {
    totalCitizens: citizens.count ?? 0,
    totalIncidents: incidents.count ?? 0,

    totalAlerts: alertRows.length,
    newAlerts: alertRows.filter(a => a.status === "new").length,
    acknowledgedAlerts: alertRows.filter(a => a.status === "acknowledged").length,
    resolvedAlerts: alertRows.filter(a => a.status === "resolved").length,
    cancelledAlerts: alertRows.filter(a => a.status === "cancelled").length,

    activeAlerts: alertRows.filter(a => a.status === "new").length,

    onlineCameras: cameraRows.filter(c => c.status === "online").length,
    offlineCameras: cameraRows.filter(c => c.status === "offline").length,
    maintenanceCameras: cameraRows.filter(c => c.status === "maintenance").length
  };
};
