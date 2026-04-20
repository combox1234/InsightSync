import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  Database,
  Download,
  Facebook,
  FileText,
  Globe,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  Menu,
  Settings,
  TrendingDown,
  TrendingUp
} from "lucide-react";
import { ApiHttpError, api, getAuthToken, setAuthToken } from "./api/client";

function Card({ title, children, action }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${
        active ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );
}

function statusChip(status) {
  if (status === "Connected") return "bg-emerald-100 text-emerald-700";
  if (status === "Pending") return "bg-amber-100 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

function IntegrationIcon({ provider }) {
  if (provider === "ga4") return <Globe size={18} className="text-orange-500" />;
  if (provider === "meta") return <Facebook size={18} className="text-blue-600" />;
  if (provider === "crm") return <Database size={18} className="text-sky-500" />;
  return <FileText size={18} className="text-green-600" />;
}

function formatDate(input) {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(date);
}

function formatFullDate(input) {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function errorText(error, fallback = "Unexpected error") {
  if (!error) return fallback;
  if (error instanceof ApiHttpError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex items-center gap-3 text-slate-700">
        <Loader2 className="animate-spin" />
        <span>Loading InsightSync...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [appState, setAppState] = useState("loading");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [authMode, setAuthMode] = useState("signin");
  const [authForm, setAuthForm] = useState({ name: "Jane Doe", email: "demo@insightsync.io", password: "password123" });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [globalError, setGlobalError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState({ metrics: [], activeIntegrations: [], recentNotifications: [] });
  const [analytics, setAnalytics] = useState({ points: [], summary: {} });
  const [reports, setReports] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profileForm, setProfileForm] = useState({
    name: "",
    role: "Marketing Lead",
    preferences: { emailAlerts: true, darkMode: false }
  });

  const unread = useMemo(() => notifications.filter((item) => item.isNew).length, [notifications]);

  const fetchAll = useCallback(async () => {
    const [d, a, r, i, n, p] = await Promise.all([
      api.dashboard.get(),
      api.analytics.get(),
      api.reports.list(),
      api.integrations.list(),
      api.notifications.list(),
      api.profile.get()
    ]);
    setDashboard(d.data);
    setAnalytics({
      points: a.data.points.map((x) => ({ ...x, label: formatDate(x.date) })),
      summary: a.data.summary
    });
    setReports(r.data);
    setIntegrations(i.data);
    setNotifications(n.data);
    setProfileForm({
      name: p.data.name,
      role: p.data.role,
      preferences: p.data.preferences
    });
  }, []);

  useEffect(() => {
    async function boot() {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const token = getAuthToken();
      if (!token) {
        setAppState("auth");
        return;
      }
      try {
        const me = await api.auth.me();
        setUser(me.data);
        await fetchAll();
        setAppState("app");
      } catch {
        setAuthToken("");
        setAppState("auth");
      }
    }
    boot();
  }, [fetchAll]);

  async function onAuthSubmit(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const response =
        authMode === "signin"
          ? await api.auth.login({ email: authForm.email, password: authForm.password })
          : await api.auth.register({ name: authForm.name, email: authForm.email, password: authForm.password });
      setAuthToken(response.data.token);
      setUser(response.data.user);
      await fetchAll();
      setAppState("app");
    } catch (error) {
      setAuthError(errorText(error, "Authentication failed"));
    } finally {
      setAuthLoading(false);
    }
  }

  async function useDemoAccount() {
    setAuthError("");
    setAuthLoading(true);
    try {
      let response;
      try {
        response = await api.auth.login({ email: "demo@insightsync.io", password: "password123" });
      } catch (error) {
        if (error instanceof ApiHttpError && error.status === 401) {
          await api.auth.register({
            name: "Jane Doe",
            email: "demo@insightsync.io",
            password: "password123"
          });
          response = await api.auth.login({ email: "demo@insightsync.io", password: "password123" });
        } else {
          throw error;
        }
      }
      setAuthToken(response.data.token);
      setUser(response.data.user);
      await fetchAll();
      setAppState("app");
    } catch (error) {
      setAuthError(errorText(error, "Demo login failed"));
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    try {
      await api.auth.logout();
    } catch {}
    setAuthToken("");
    setAppState("auth");
    setUser(null);
  }

  async function refresh() {
    setGlobalError("");
    setIsRefreshing(true);
    try {
      await fetchAll();
    } catch (error) {
      setGlobalError(errorText(error, "Failed to refresh"));
    } finally {
      setIsRefreshing(false);
    }
  }

  async function createReport() {
    setIsGenerating(true);
    try {
      const res = await api.reports.create({
        name: `Performance Report - ${new Date().toLocaleDateString("en-US")}`,
        type: "PDF"
      });
      setReports((prev) => [res.data, ...prev]);
    } catch (error) {
      setGlobalError(errorText(error, "Report generation failed"));
    } finally {
      setIsGenerating(false);
    }
  }

  async function toggleIntegration(tool) {
    try {
      const action = tool.status === "Connected" ? "disconnect" : "connect";
      const res = await api.integrations.update(tool.id, action);
      setIntegrations((prev) => prev.map((item) => (item.id === tool.id ? res.data : item)));
      await refresh();
    } catch (error) {
      setGlobalError(errorText(error, "Integration update failed"));
    }
  }

  async function markRead(id) {
    try {
      await api.notifications.read(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isNew: false } : n)));
    } catch (error) {
      setGlobalError(errorText(error, "Could not update notification"));
    }
  }

  async function saveProfile() {
    setSavingProfile(true);
    try {
      const res = await api.profile.update(profileForm);
      setUser((prev) => (prev ? { ...prev, name: res.data.name, role: res.data.role } : prev));
    } catch (error) {
      setGlobalError(errorText(error, "Profile update failed"));
    } finally {
      setSavingProfile(false);
    }
  }

  if (appState === "loading") return <LoadingScreen />;

  if (appState === "auth") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-600 text-white p-3 rounded-xl">
              <LayoutDashboard size={26} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center">InsightSync</h1>
          <p className="text-slate-500 text-sm text-center mt-1 mb-6">Unified performance dashboard</p>
          {authError && <p className="text-sm mb-3 text-rose-700 bg-rose-50 border border-rose-200 rounded p-2">{authError}</p>}
          <form onSubmit={onAuthSubmit} className="space-y-3">
            {authMode === "signup" && (
              <input
                className="w-full p-2 rounded border border-slate-200 bg-slate-50"
                placeholder="Name"
                value={authForm.name}
                onChange={(e) => setAuthForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            )}
            <input
              className="w-full p-2 rounded border border-slate-200 bg-slate-50"
              placeholder="Email"
              type="email"
              value={authForm.email}
              onChange={(e) => setAuthForm((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <input
              className="w-full p-2 rounded border border-slate-200 bg-slate-50"
              placeholder="Password"
              type="password"
              value={authForm.password}
              onChange={(e) => setAuthForm((prev) => ({ ...prev, password: e.target.value }))}
              required
            />
            <button disabled={authLoading} className="w-full bg-blue-600 text-white rounded p-2 font-semibold disabled:opacity-60">
              {authLoading ? "Please wait..." : authMode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
          <button
            disabled={authLoading}
            onClick={useDemoAccount}
            className="w-full mt-2 border border-slate-200 rounded p-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
          >
            Use Demo Account
          </button>
          <button className="text-xs mt-4 text-blue-700 font-semibold" onClick={() => setAuthMode((m) => (m === "signin" ? "signup" : "signin"))}>
            {authMode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside
        className={`${sidebarOpen ? "w-64" : "w-20"} ${
          sidebarOpen ? "block" : "hidden md:block"
        } bg-white border-r border-slate-200 p-3 transition-all`}
      >
        <div className="px-2 py-3 font-bold text-slate-800">InsightSync</div>
        <div className="space-y-1">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
          <SidebarItem icon={BarChart3} label="Analytics" active={activeTab === "analytics"} onClick={() => setActiveTab("analytics")} />
          <SidebarItem icon={FileText} label="Reports" active={activeTab === "reports"} onClick={() => setActiveTab("reports")} />
          <SidebarItem icon={Link2} label="Integrations" active={activeTab === "integrations"} onClick={() => setActiveTab("integrations")} />
          <SidebarItem icon={Bell} label="Notifications" active={activeTab === "notifications"} onClick={() => setActiveTab("notifications")} />
          <SidebarItem icon={Settings} label="Settings" active={activeTab === "settings"} onClick={() => setActiveTab("settings")} />
          <SidebarItem icon={LogOut} label="Logout" onClick={logout} />
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <header className="mb-4 flex items-center justify-between bg-white border border-slate-200 rounded-xl p-3">
          <button className="md:hidden p-2 rounded hover:bg-slate-100" onClick={() => setSidebarOpen((v) => !v)}>
            <Menu size={18} />
          </button>
          <div className="text-sm text-slate-500">Welcome back, {user?.name || "User"}</div>
          <button onClick={refresh} className="text-sm border border-slate-200 rounded px-3 py-1.5 bg-white">
            {isRefreshing ? "Refreshing..." : `Sync Data (${unread} alerts)`}
          </button>
        </header>

        {globalError && <div className="mb-4 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{globalError}</div>}

        {activeTab === "dashboard" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {dashboard.metrics.map((metric) => (
                <Card key={metric.id}>
                  <p className="text-xs text-slate-500">{metric.label}</p>
                  <p className="text-2xl font-bold mt-1">{metric.value}</p>
                  <p className={`text-xs mt-1 flex items-center gap-1 ${metric.color}`}>
                    {metric.trend === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {metric.change}
                  </p>
                </Card>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <Card title="Active Integrations">
                <div className="space-y-2">
                  {dashboard.activeIntegrations.map((tool) => (
                    <div key={tool.id} className="flex items-center justify-between p-2 rounded border border-slate-100">
                      <div className="flex items-center gap-2 text-sm">
                        <IntegrationIcon provider={tool.provider} />
                        <span>{tool.name}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-1 rounded-full font-semibold ${statusChip(tool.status)}`}>{tool.status}</span>
                    </div>
                  ))}
                </div>
              </Card>
              <Card title="Recent Notifications">
                <div className="space-y-2">
                  {dashboard.recentNotifications.map((item) => (
                    <div key={item.id} className="rounded border border-slate-100 p-2">
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.description}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <Card title="Revenue Trend">
            <div className="h-48 flex items-end gap-2">
              {analytics.points.map((point) => (
                <div key={point.id} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-blue-500/80 rounded-t" style={{ height: `${Math.max(6, point.revenue / 100)}px` }}></div>
                  <span className="text-[10px] text-slate-500">{point.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Total Users</p>
                <p className="font-bold">{(analytics.summary.totalUsers || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Avg Session</p>
                <p className="font-bold">{analytics.summary.avgSession || "N/A"}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase">Bounce Rate</p>
                <p className="font-bold">{analytics.summary.bounceRate || "N/A"}</p>
              </div>
            </div>
          </Card>
        )}

        {activeTab === "reports" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button onClick={createReport} disabled={isGenerating} className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-semibold">
                {isGenerating ? "Generating..." : "Create Report"}
              </button>
            </div>
            <Card title="Recent Reports">
              <div className="space-y-2">
                {reports.map((r) => (
                  <div key={r.id} className="flex items-center justify-between border border-slate-100 rounded p-2">
                    <div>
                      <p className="text-sm font-semibold">{r.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatFullDate(r.createdAt)} • {r.type}
                      </p>
                    </div>
                    <a href={r.downloadUrl || "#"} className="p-2 rounded hover:bg-slate-100">
                      <Download size={16} />
                    </a>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "integrations" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {integrations.map((tool) => (
              <Card key={tool.id} title={tool.name} action={<span className={`text-[10px] px-2 py-1 rounded-full ${statusChip(tool.status)}`}>{tool.status}</span>}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IntegrationIcon provider={tool.provider} />
                    <span className="text-sm text-slate-600">{tool.description}</span>
                  </div>
                </div>
                <button
                  onClick={() => toggleIntegration(tool)}
                  className={`mt-4 text-sm px-3 py-1.5 rounded ${tool.status === "Connected" ? "bg-rose-50 text-rose-700" : "bg-blue-600 text-white"}`}
                >
                  {tool.status === "Connected" ? "Disconnect" : "Connect"}
                </button>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "notifications" && (
          <Card title="Notifications">
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n.id} className="rounded border border-slate-100 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{n.title}</p>
                    {n.isNew && <span className="text-[10px] px-2 py-1 rounded bg-blue-50 text-blue-700 font-semibold">New</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{n.description}</p>
                  {n.isNew && (
                    <button onClick={() => markRead(n.id)} className="text-xs mt-2 font-semibold text-blue-700">
                      Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === "settings" && (
          <Card title="Profile & Preferences">
            <div className="space-y-3">
              <input
                className="w-full p-2 rounded border border-slate-200 bg-slate-50"
                value={profileForm.name}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Full name"
              />
              <select
                className="w-full p-2 rounded border border-slate-200 bg-slate-50"
                value={profileForm.role}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option>Marketing Lead</option>
                <option>Marketing Executive</option>
                <option>Business Analyst</option>
                <option>Founder</option>
                <option>Business Owner</option>
              </select>
              <label className="flex items-center justify-between text-sm">
                <span>Email Alerts</span>
                <input
                  type="checkbox"
                  checked={profileForm.preferences.emailAlerts}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      preferences: { ...prev.preferences, emailAlerts: e.target.checked }
                    }))
                  }
                />
              </label>
              <label className="flex items-center justify-between text-sm">
                <span>Dark Mode</span>
                <input
                  type="checkbox"
                  checked={profileForm.preferences.darkMode}
                  onChange={(e) =>
                    setProfileForm((prev) => ({
                      ...prev,
                      preferences: { ...prev.preferences, darkMode: e.target.checked }
                    }))
                  }
                />
              </label>
              <button onClick={saveProfile} disabled={savingProfile} className="bg-blue-600 text-white rounded px-3 py-2 text-sm font-semibold">
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}

