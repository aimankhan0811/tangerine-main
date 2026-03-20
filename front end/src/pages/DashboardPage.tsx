import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { fetchDashboardStats, type DashboardStats } from "../lib/dashboardApi";

const COLORS = {
  done: "#4ade80",
  partial: "#fbbf24",
  skipped: "#f87171",
  delayed: "#a78bfa",
};

type Props = {
  userId: string;
};

export function DashboardPage({ userId }: Props) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    fetchDashboardStats(userId)
      .then((data) => {
        if (!cancelled) {
          setStats(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading) {
    return (
      <section className="panel dashboard-panel">
        <p className="panel-subtitle">Loading dashboard...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel dashboard-panel">
        <p className="warning-text">{error}</p>
      </section>
    );
  }

  if (!stats) {
    return null;
  }

  const pieData = Object.entries(stats.adherence_by_activity).flatMap(([activity, data]) => [
    { name: `${activity} Done`, value: data.done, color: COLORS.done },
    { name: `${activity} Partial`, value: data.partial, color: COLORS.partial },
    { name: `${activity} Skipped`, value: data.skipped, color: COLORS.skipped },
    { name: `${activity} Delayed`, value: data.delayed, color: COLORS.delayed },
  ]);

  const overallPieData = [
    { name: "Done", value: Object.values(stats.adherence_by_activity).reduce((acc, d) => acc + d.done, 0) },
    { name: "Partial", value: Object.values(stats.adherence_by_activity).reduce((acc, d) => acc + d.partial, 0) },
    { name: "Skipped", value: Object.values(stats.adherence_by_activity).reduce((acc, d) => acc + d.skipped, 0) },
    { name: "Delayed", value: Object.values(stats.adherence_by_activity).reduce((acc, d) => acc + d.delayed, 0) },
  ];

  const weeklyData = stats.weekly_adherence.map((d) => ({
    day: d.day,
    adherence: d.rate,
  }));

  const activityBarData = Object.entries(stats.adherence_by_activity).map(([activity, data]) => ({
    activity: activity.charAt(0).toUpperCase() + activity.slice(1),
    done: data.done,
    partial: data.partial,
    skipped: data.skipped,
    delayed: data.delayed,
  }));

  return (
    <section className="panel dashboard-panel">
      <div className="dashboard-header">
        <h2 className="panel-title">Patient Dashboard</h2>
        <p className="panel-subtitle">Health Overview & Adherence Tracking</p>
      </div>

      <div className="dashboard-summary">
        <div className="summary-card summary-main">
          <span className="summary-value">{stats.overall_adherence}%</span>
          <span className="summary-label">Overall Adherence</span>
        </div>
        <div className="summary-card">
          <span className="summary-value">{stats.total_tracked_items}</span>
          <span className="summary-label">Tracked Items</span>
        </div>
        <div className="summary-card">
          <span className="summary-value">{stats.conditions.length}</span>
          <span className="summary-label">Conditions</span>
        </div>
        <div className="summary-card">
          <span className="summary-value">{stats.upcoming_appointments.length}</span>
          <span className="summary-label">Upcoming</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-chart">
          <h3 className="chart-title">Overall Adherence</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={overallPieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {overallPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-chart">
          <h3 className="chart-title">Weekly Adherence Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" stroke="#b8afae" fontSize={12} />
              <YAxis stroke="#b8afae" fontSize={12} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: "#1a191c", border: "1px solid #3a3439", borderRadius: 8 }}
                labelStyle={{ color: "#e4dfd9" }}
              />
              <Bar dataKey="adherence" fill="#5f8787" radius={[4, 4, 0, 0]} name="Adherence %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-chart">
          <h3 className="chart-title">Adherence by Activity</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={activityBarData} layout="vertical">
              <XAxis type="number" stroke="#b8afae" fontSize={12} />
              <YAxis dataKey="activity" type="category" stroke="#b8afae" fontSize={12} width={70} />
              <Tooltip
                contentStyle={{ background: "#1a191c", border: "1px solid #3a3439", borderRadius: 8 }}
                labelStyle={{ color: "#e4dfd9" }}
              />
              <Legend />
              <Bar dataKey="done" stackId="a" fill={COLORS.done} name="Done" />
              <Bar dataKey="partial" stackId="a" fill={COLORS.partial} name="Partial" />
              <Bar dataKey="skipped" stackId="a" fill={COLORS.skipped} name="Skipped" />
              <Bar dataKey="delayed" stackId="a" fill={COLORS.delayed} name="Delayed" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-chart">
          <h3 className="chart-title">Biomarker Status</h3>
          <div className="biomarker-list">
            {stats.biomarkers.map((bm, idx) => (
              <div key={idx} className={`biomarker-item biomarker-${bm.status}`}>
                <div className="biomarker-header">
                  <span className="biomarker-name">{bm.name}</span>
                  <span className={`biomarker-status-badge ${bm.status}`}>{bm.status.replace("_", " ")}</span>
                </div>
                <div className="biomarker-values">
                  <span className="biomarker-current">{bm.current}</span>
                  <span className="biomarker-target">Target: {bm.target} {bm.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-section">
          <h3 className="section-title">Conditions</h3>
          <div className="conditions-list">
            {stats.conditions.map((cond, idx) => (
              <div key={idx} className="condition-card">
                <span className="condition-name">{cond.name}</span>
                <span className={`condition-status ${cond.status}`}>{cond.status}</span>
                <span className="condition-date">Last check: {cond.lastCheck}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <h3 className="section-title">Upcoming Appointments</h3>
          <div className="appointments-list">
            {stats.upcoming_appointments.map((apt, idx) => (
              <div key={idx} className="appointment-card">
                <span className="appointment-doctor">{apt.doctor}</span>
                <span className="appointment-specialty">{apt.specialty}</span>
                <span className="appointment-date">{apt.date}</span>
                <span className="appointment-type">{apt.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3 className="section-title">Recent Activity</h3>
        <div className="recent-activity-list">
          {stats.recent_activity.map((act, idx) => (
            <div key={idx} className={`activity-item activity-${act.type}`}>
              <span className={`activity-status-dot ${act.status}`}></span>
              <span className="activity-title">{act.title}</span>
              <span className="activity-time">{act.time}</span>
              <span className={`activity-status-text ${act.status}`}>{act.status}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
