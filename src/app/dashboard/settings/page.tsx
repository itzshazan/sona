"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Key,
  User,
  Bell,
  Shield,
  Database,
  Activity,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  Loader2,
  RefreshCw,
  Palette,
  Sun,
  Moon,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { useThemeStore } from "@/stores/theme-store";

type KeyHealthItem = {
  id: string;
  status: "active" | "near_limit" | "exhausted" | "failed";
  usage: number;
  feature: string;
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("keys");
  const [showKeys, setShowKeys] = useState(false);
  const [keyHealth, setKeyHealth] = useState<KeyHealthItem[]>([
    { id: "KEY_1", status: "active", usage: 45, feature: "Router Agent, Method Comparison" },
    { id: "KEY_2", status: "active", usage: 72, feature: "Summarizer Agent, Literature Review" },
    { id: "KEY_3", status: "near_limit", usage: 85, feature: "Fact-Checker, Method Comparison" },
    { id: "KEY_4", status: "active", usage: 30, feature: "Gap Finder, Literature Review" },
  ]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "Dr. Jane Smith",
    email: "jane@stanford.edu",
    role: "phd",
  });
  const [notifications, setNotifications] = useState([
    { label: "Retraction alerts for uploaded papers", enabled: true },
    { label: "Processing completion notifications", enabled: true },
    { label: "Weekly research digest", enabled: false },
    { label: "API key usage warnings", enabled: true },
    { label: "New feature announcements", enabled: false },
  ]);
  const { toast } = useToast();

  const fetchKeyHealth = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/keys");
      const data = await res.json();
      if (data.keys && Array.isArray(data.keys)) {
        const mapped: KeyHealthItem[] = data.keys.map(
          (k: { key_id: string; status: string; daily_token_usage: number; daily_limit: number; error_count?: number }) => {
            const usagePercent = k.daily_limit > 0 ? Math.round((k.daily_token_usage / k.daily_limit) * 100) : 0;
            // Map features from key allocations
            const featureMap: Record<string, string> = {
              KEY_1: "Router Agent, Method Comparison",
              KEY_2: "Summarizer, Literature Review",
              KEY_3: "Fact-Checker, Method Comparison",
              KEY_4: "Gap Finder, Literature Review",
            };
            return {
              id: k.key_id,
              status: k.status === "exhausted" || k.status === "failed"
                ? "failed"
                : usagePercent >= 80
                ? "near_limit"
                : "active",
              usage: usagePercent,
              feature: featureMap[k.key_id] || "General",
            } as KeyHealthItem;
          }
        );
        setKeyHealth(mapped);
      }
    } catch {
      // Keep existing sample data
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchKeyHealth();
  }, []);

  const handleSaveProfile = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({ type: "success", title: "Profile saved", message: "Your settings have been updated." });
    }, 600);
  };

  const toggleNotification = (index: number) => {
    setNotifications((prev) =>
      prev.map((n, i) => (i === index ? { ...n, enabled: !n.enabled } : n))
    );
    toast({ type: "info", title: "Notification updated", duration: 2000 });
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-t-primary flex items-center gap-2">
          <Settings className="h-6 w-6 text-purple-light" />
          Settings
        </h1>
        <p className="text-t-secondary text-sm mt-1">
          Manage your API keys, profile, and notification preferences.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 p-1 rounded-xl bg-surface border border-border-theme w-fit">
        {[
          { id: "keys", label: "API Keys", icon: Key },
          { id: "profile", label: "Profile", icon: User },
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "appearance", label: "Appearance", icon: Palette },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-purple-primary/20 text-purple-light"
                : "text-t-muted hover:text-t-secondary"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* API Keys Tab */}
      {activeTab === "keys" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Gemini Key Manager Status */}
          <div className="rounded-2xl border border-purple-primary/10 bg-[#0a0a1a]/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-t-primary flex items-center gap-2">
                <Shield className="h-4 w-4 text-purple-light" />
                Gemini Multi-Key Manager
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchKeyHealth}
                  disabled={isRefreshing}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-purple-light hover:bg-purple-primary/10 transition-all disabled:opacity-50"
                  title="Refresh key status"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                </button>
                <span className="badge-verified text-xs px-2 py-0.5 rounded-full">
                  Operational
                </span>
              </div>
            </div>
            <p className="text-xs text-t-muted mb-4">
              Feature-level key allocation with automatic backup and failover.
              Keys are never exposed to the frontend.
            </p>

            {/* Key Health Table */}
            <div className="rounded-xl border border-border-theme overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-theme bg-navy">
                    <th className="text-left text-[10px] font-medium text-t-muted uppercase px-4 py-2">
                      Key
                    </th>
                    <th className="text-left text-[10px] font-medium text-t-muted uppercase px-4 py-2">
                      Status
                    </th>
                    <th className="text-left text-[10px] font-medium text-t-muted uppercase px-4 py-2">
                      Usage
                    </th>
                    <th className="text-left text-[10px] font-medium text-t-muted uppercase px-4 py-2">
                      Assigned Features
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-theme">
                  {keyHealth.map((key) => (
                    <tr key={key.id} className="hover:bg-surface-hover">
                      <td className="px-4 py-2.5 text-xs font-mono text-t-primary">
                        {showKeys
                          ? `GEMINI_${key.id}`
                          : `GEMINI_${key.id.slice(0, 3)}•••`}
                      </td>
                      <td className="px-4 py-2.5">
                        {key.status === "active" ? (
                          <span className="inline-flex items-center gap-1 text-xs text-green-400">
                            <CheckCircle className="h-3 w-3" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                            <AlertCircle className="h-3 w-3" />
                            Near Limit
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-gray-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                key.usage >= 80
                                  ? "bg-amber-500"
                                  : "bg-green-500"
                              }`}
                              style={{ width: `${key.usage}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-gray-500">
                            {key.usage}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-t-secondary">
                        {key.feature}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={() => setShowKeys(!showKeys)}
              className="mt-3 flex items-center gap-1.5 text-xs text-purple-light hover:underline"
            >
              {showKeys ? (
                <EyeOff className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
              {showKeys ? "Hide" : "Show"} key names
            </button>
          </div>

          {/* Failover Configuration */}
          <div className="rounded-2xl border border-border-theme bg-surface/60 p-6">
            <h3 className="text-sm font-semibold text-t-primary mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-purple-light" />
              Failover Configuration
            </h3>
            <div className="space-y-3 text-xs text-t-secondary">
              <div className="flex items-center justify-between py-2 border-b border-border-theme">
                <span>Auto-retry on 429 rate limit</span>
                <span className="text-green-400">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border-theme">
                <span>Auto-retry on 401 auth error</span>
                <span className="text-green-400">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border-theme">
                <span>Timeout threshold</span>
                <span className="text-t-primary">30 seconds</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border-theme">
                <span>Smart rotation (&gt;80% usage)</span>
                <span className="text-green-400">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>Priority key pool</span>
                <span className="text-t-primary">Fact-checker, Validation</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border-theme bg-surface/60 p-6"
        >
          <h3 className="text-sm font-semibold text-t-primary mb-5">Profile Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-t-secondary mb-1.5">Full Name</label>
              <input
                value={profileForm.name}
                onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full py-2.5 px-4 rounded-xl bg-navy border border-border-theme text-t-primary text-sm focus:outline-none focus:border-purple-primary/40"
              />
            </div>
            <div>
              <label className="block text-xs text-t-secondary mb-1.5">Email</label>
              <input
                value={profileForm.email}
                onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full py-2.5 px-4 rounded-xl bg-navy border border-border-theme text-t-primary text-sm focus:outline-none focus:border-purple-primary/40"
              />
            </div>
            <div>
              <label className="block text-xs text-t-secondary mb-1.5">Role</label>
              <select
                value={profileForm.role}
                onChange={(e) => setProfileForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full py-2.5 px-4 rounded-xl bg-navy border border-border-theme text-t-primary text-sm focus:outline-none focus:border-purple-primary/40"
              >
                <option value="phd">PhD Student</option>
                <option value="undergrad">Undergraduate</option>
                <option value="industry">Industry</option>
              </select>
            </div>
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-primary hover:bg-purple-primary/90 text-white text-sm font-medium transition-all disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </motion.div>
      )}

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border-theme bg-surface/60 p-6"
        >
          <h3 className="text-sm font-semibold text-t-primary mb-5">Notification Preferences</h3>
          <div className="space-y-4">
            {notifications.map((notif, idx) => (
              <div
                key={notif.label}
                className="flex items-center justify-between py-2 border-b border-border-theme"
              >
                <span className="text-sm text-t-secondary">{notif.label}</span>
                <button
                  onClick={() => toggleNotification(idx)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${
                    notif.enabled ? "bg-purple-primary" : "bg-gray-700"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                      notif.enabled ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === "appearance" && <AppearanceTab />}
    </div>
  );
}

/* ───────── Appearance Tab ───────── */
function AppearanceTab() {
  const { mode, setMode } = useThemeStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Theme mode picker */}
      <div className="rounded-2xl border border-border-theme bg-surface/60 p-6">
        <h3 className="text-sm font-semibold text-t-primary mb-5">Theme</h3>
        <div className="grid grid-cols-2 gap-4">
          {/* Dark */}
          <button
            onClick={() => setMode("dark")}
            className={`rounded-xl border-2 p-5 text-left transition-all ${
              mode === "dark"
                ? "border-purple-primary bg-purple-primary/10"
                : "border-border-theme hover:border-purple-primary/40"
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                mode === "dark" ? "bg-purple-primary/20" : "bg-surface"
              }`}>
                <Moon className={`h-5 w-5 ${mode === "dark" ? "text-purple-light" : "text-t-muted"}`} />
              </div>
              <div>
                <div className="text-sm font-medium text-t-primary">Dark</div>
                <div className="text-xs text-t-muted">Easier on the eyes</div>
              </div>
            </div>
            <div className="rounded-lg bg-[#050510] border border-white/5 p-3 space-y-1.5">
              <div className="h-2 w-3/4 rounded bg-white/10" />
              <div className="h-2 w-1/2 rounded bg-white/5" />
              <div className="h-2 w-2/3 rounded bg-purple-primary/20" />
            </div>
          </button>

          {/* Light */}
          <button
            onClick={() => setMode("light")}
            className={`rounded-xl border-2 p-5 text-left transition-all ${
              mode === "light"
                ? "border-purple-primary bg-purple-primary/10"
                : "border-border-theme hover:border-purple-primary/40"
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                mode === "light" ? "bg-purple-primary/20" : "bg-surface"
              }`}>
                <Sun className={`h-5 w-5 ${mode === "light" ? "text-purple-light" : "text-t-muted"}`} />
              </div>
              <div>
                <div className="text-sm font-medium text-t-primary">Light</div>
                <div className="text-xs text-t-muted">Classic bright mode</div>
              </div>
            </div>
            <div className="rounded-lg bg-white border border-gray-200 p-3 space-y-1.5">
              <div className="h-2 w-3/4 rounded bg-gray-200" />
              <div className="h-2 w-1/2 rounded bg-gray-100" />
              <div className="h-2 w-2/3 rounded bg-purple-primary/20" />
            </div>
          </button>
        </div>
      </div>

      {/* Accent info */}
      <div className="rounded-2xl border border-border-theme bg-surface/60 p-6">
        <h3 className="text-sm font-semibold text-t-primary mb-3">Accent Color</h3>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-primary ring-2 ring-purple-primary/30 ring-offset-2 ring-offset-background" />
          <div>
            <div className="text-sm text-t-primary font-medium">Synora Purple</div>
            <div className="text-xs text-t-muted">#7c3aed — default accent</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
