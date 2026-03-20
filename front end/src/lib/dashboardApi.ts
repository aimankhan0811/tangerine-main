const backendHttpUrl = import.meta.env.VITE_BACKEND_HTTP_URL ?? "http://localhost:8000";

export interface DashboardStats {
  user_id: string;
  overall_adherence: number;
  total_tracked_items: number;
  adherence_by_activity: {
    medication: { done: number; partial: number; skipped: number; delayed: number };
    diet: { done: number; partial: number; skipped: number; delayed: number };
    sleep: { done: number; partial: number; skipped: number; delayed: number };
    activity: { done: number; partial: number; skipped: number; delayed: number };
  };
  weekly_adherence: { day: string; rate: number }[];
  biomarkers: {
    name: string;
    current: string;
    target: string;
    unit: string;
    status: "on_track" | "warning" | "improving";
  }[];
  conditions: { name: string; status: string; lastCheck: string }[];
  upcoming_appointments: { doctor: string; specialty: string; date: string; type: string }[];
  recent_activity: { type: string; title: string; status: string; time: string }[];
  generated_at: string;
}

export interface AdherenceHistoryEntry {
  date: string;
  day: string;
  status: string;
}

export async function fetchDashboardStats(userId: string = "raksha-user"): Promise<DashboardStats> {
  const response = await fetch(`${backendHttpUrl}/api/dashboard/stats?user_id=${encodeURIComponent(userId)}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch dashboard stats: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchAdherenceHistory(
  userId: string = "raksha-user",
  days: number = 30,
  activityType?: string
): Promise<{ history: AdherenceHistoryEntry[] }> {
  let url = `${backendHttpUrl}/api/dashboard/history?user_id=${encodeURIComponent(userId)}&days=${days}`;
  if (activityType) {
    url += `&activity_type=${encodeURIComponent(activityType)}`;
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch adherence history: ${response.statusText}`);
  }
  return response.json();
}
