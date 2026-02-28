"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import {
  FileText,
  Upload,
  GitBranch,
  ShieldCheck,
  Lightbulb,
  Activity,
  TrendingUp,
  Clock,
  Zap,
  CheckCircle,
  AlertCircle,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { usePapersStore } from "@/stores/papers-store";
import { useChatStore } from "@/stores/chat-store";
import { useWorkflowStore } from "@/stores/workflow-store";
import { useActivityStore, type ActivityEvent } from "@/stores/activity-store";

const recentPapersStatic = [
  {
    title: "Attention Is All You Need",
    authors: "Vaswani et al.",
    date: "2 hours ago",
    status: "processed",
    confidence: 94,
  },
  {
    title: "BERT: Pre-training of Deep Bidirectional Transformers",
    authors: "Devlin et al.",
    date: "1 day ago",
    status: "processed",
    confidence: 91,
  },
  {
    title: "GPT-4 Technical Report",
    authors: "OpenAI",
    date: "3 days ago",
    status: "processing",
    confidence: null,
  },
  {
    title: "Scaling Laws for Neural Language Models",
    authors: "Kaplan et al.",
    date: "1 week ago",
    status: "processed",
    confidence: 88,
  },
];

const quickActions = [
  {
    label: "Upload Paper",
    href: "/dashboard/upload",
    icon: Upload,
    description: "Drop a PDF to get started",
  },
  {
    label: "View Workflow",
    href: "/dashboard/workflow",
    icon: GitBranch,
    description: "See your research pipeline",
  },
  {
    label: "Find Gaps",
    href: "/dashboard/gaps",
    icon: Lightbulb,
    description: "Discover research directions",
  },
];

const activityIconMap: Record<ActivityEvent["type"], { icon: typeof CheckCircle; color: string; bg: string }> = {
  upload: { icon: Upload, color: "text-blue-400", bg: "bg-blue-500/10" },
  validation: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10" },
  chat: { icon: MessageSquare, color: "text-purple-400", bg: "bg-purple-500/10" },
  gap: { icon: Lightbulb, color: "text-amber-400", bg: "bg-amber-500/10" },
  retraction: { icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10" },
  workflow: { icon: Zap, color: "text-cyan-400", bg: "bg-cyan-500/10" },
  comparison: { icon: Activity, color: "text-indigo-400", bg: "bg-indigo-500/10" },
};

function getTimeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

const defaultActivityFeed = [
  {
    icon: CheckCircle,
    color: "text-green-400",
    bg: "bg-green-500/10",
    title: "Welcome to Synora",
    description: "Start by uploading a paper or chatting with the AI agents.",
    time: "Just now",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useUser();
  const { papers } = usePapersStore();
  const messages = useChatStore((s) => s.messages);
  const workflowNodes = useWorkflowStore((s) => s.nodes);
  const activityEvents = useActivityStore((s) => s.events);
  const [keyStatus, setKeyStatus] = useState({ active: 0, total: 0, avgLatency: "—" });

  useEffect(() => {
    fetch("/api/keys")
      .then((r) => r.json())
      .then((data) => {
        setKeyStatus({
          active: data.summary?.active ?? 3,
          total: data.summary?.total ?? 4,
          avgLatency: `${data.summary?.avgUsagePercent ?? 0}%`,
        });
      })
      .catch(() => {});
  }, []);

  const readyPapers = papers.filter((p) => p.status === "ready");
  const totalChunks = papers.reduce((sum, p) => sum + p.totalChunks, 0);
  const avgConfidence = readyPapers.length > 0
    ? Math.round(readyPapers.reduce((sum, p) => sum + p.confidence * 100, 0) / readyPapers.length)
    : 0;
  const chatCount = messages.filter((m) => m.role === "assistant" && !m.isLoading).length;
  const completedNodes = workflowNodes.filter((n) => n.status === "completed").length;

  const dynamicStats = [
    {
      label: "Papers Uploaded",
      value: String(papers.length),
      change: `${readyPapers.length} processed`,
      icon: FileText,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      label: "Total Chunks",
      value: String(totalChunks),
      change: `${avgConfidence}% avg confidence`,
      icon: ShieldCheck,
      color: "text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
    },
    {
      label: "AI Responses",
      value: String(chatCount),
      change: `${messages.length} total messages`,
      icon: MessageSquare,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
    },
    {
      label: "Workflow Steps",
      value: `${completedNodes}/${workflowNodes.length}`,
      change: `${workflowNodes.length - completedNodes} remaining`,
      icon: GitBranch,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-t-primary"
        >
          Welcome back, {user?.firstName || "Researcher"}
        </motion.h1>
        <p className="text-t-secondary text-sm mt-1">
          Here&apos;s an overview of your research activity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {dynamicStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-border-theme bg-surface/60 backdrop-blur-sm p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-10 h-10 rounded-xl ${stat.bg} border flex items-center justify-center`}
              >
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <TrendingUp className="h-4 w-4 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-t-primary">{stat.value}</div>
            <div className="text-xs text-t-muted mt-1">{stat.label}</div>
            <div className="text-xs text-green-400/70 mt-1">{stat.change}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Papers */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-purple-primary/10 bg-[#0a0a1a]/60 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between p-5 border-b border-border-theme">
              <h2 className="text-sm font-semibold text-t-primary flex items-center gap-2">
                <Clock className="h-4 w-4 text-purple-light" />
                Recent Papers
              </h2>
              <Link
                href="/dashboard/papers"
                className="text-xs text-purple-light hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="divide-y divide-border-theme">
              {papers.slice(0, 5).map((paper) => (
                <div
                  key={paper.id}
                  className="flex items-center justify-between p-4 hover:bg-surface-hover transition-colors cursor-pointer"
                  onClick={() => router.push("/dashboard/papers")}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-purple-primary/10 border border-purple-primary/15 flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4 text-purple-light" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-t-primary truncate">
                        {paper.title}
                      </div>
                      <div className="text-xs text-t-muted">
                        {paper.wordCount.toLocaleString()} words · {paper.totalChunks} chunks
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {paper.status === "ready" ? (
                      <span className="badge-verified text-xs px-2 py-0.5 rounded-full">
                        {Math.round(paper.confidence * 100)}%
                      </span>
                    ) : paper.status === "processing" ? (
                      <span className="flex items-center gap-1 text-xs text-amber-400">
                        <Activity className="h-3 w-3 animate-pulse" />
                        Processing
                      </span>
                    ) : (
                      <span className="text-xs text-red-400">Error</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl border border-border-theme bg-surface/60 backdrop-blur-sm"
          >
            <div className="p-5 border-b border-border-theme">
              <h2 className="text-sm font-semibold text-t-primary">
                Quick Actions
              </h2>
            </div>
            <div className="p-3 space-y-2">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-purple-primary/10 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center group-hover:bg-purple-primary/20 transition-colors">
                    <action.icon className="h-5 w-5 text-purple-light" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-t-primary">
                      {action.label}
                    </div>
                    <div className="text-xs text-t-muted">
                      {action.description}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* AI System Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-4 rounded-2xl border border-border-theme bg-surface/60 backdrop-blur-sm p-5"
          >
            <h3 className="text-sm font-semibold text-t-primary mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-green-400" />
              AI System Status
            </h3>
            <div className="space-y-3">
              {[
                { name: "Gemini API", status: "Operational", ok: true },
                { name: "Vector DB", status: "Operational", ok: true },
                { name: "Key Pool", status: `${keyStatus.active}/${keyStatus.total} Active`, ok: keyStatus.active > 0 },
                { name: "Avg Usage", status: keyStatus.avgLatency, ok: true },
              ].map((s) => (
                <div key={s.name} className="flex items-center justify-between">
                  <span className="text-xs text-t-secondary">{s.name}</span>
                  <span
                    className={`text-xs ${
                      s.ok ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Activity Feed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-6 rounded-2xl border border-border-theme bg-surface/60 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between p-5 border-b border-border-theme">
          <h2 className="text-sm font-semibold text-t-primary flex items-center gap-2">
            <Activity className="h-4 w-4 text-purple-light" />
            Recent Activity
          </h2>
          <span className="text-xs text-t-muted">{activityEvents.length || defaultActivityFeed.length} events</span>
        </div>
        <div className="divide-y divide-border-theme">
          {(activityEvents.length > 0
            ? activityEvents.slice(0, 10).map((evt, i) => {
                const config = activityIconMap[evt.type] || activityIconMap.chat;
                return { icon: config.icon, color: config.color, bg: config.bg, title: evt.title, description: evt.description, time: getTimeAgo(evt.timestamp), key: evt.id };
              })
            : defaultActivityFeed.map((item, i) => ({ ...item, key: `default-${i}` }))
          ).map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.05 }}
              className="flex items-start gap-3 p-4 hover:bg-surface-hover transition-colors"
            >
              <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                <item.icon className={`h-4 w-4 ${item.color}`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-t-primary">{item.title}</div>
                <div className="text-xs text-t-muted mt-0.5 line-clamp-1">{item.description}</div>
              </div>
              <span className="text-[10px] text-t-muted whitespace-nowrap shrink-0">{item.time}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
