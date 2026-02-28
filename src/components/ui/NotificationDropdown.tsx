"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Upload,
  Lightbulb,
  MessageSquare,
  Zap,
  X,
} from "lucide-react";

interface Notification {
  id: string;
  icon: React.ElementType;
  color: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

const initialNotifications: Notification[] = [
  {
    id: "n1",
    icon: CheckCircle,
    color: "text-green-400",
    title: "Citation validation complete",
    description: "12 citations verified for \"Attention Is All You Need\"",
    time: "2m ago",
    read: false,
  },
  {
    id: "n2",
    icon: Upload,
    color: "text-blue-400",
    title: "Paper processed",
    description: "BERT paper is ready for analysis",
    time: "14m ago",
    read: false,
  },
  {
    id: "n3",
    icon: AlertTriangle,
    color: "text-red-400",
    title: "Retraction alert",
    description: "1 referenced paper flagged — review recommended",
    time: "2h ago",
    read: false,
  },
  {
    id: "n4",
    icon: Lightbulb,
    color: "text-amber-400",
    title: "New gaps found",
    description: "4 research directions identified",
    time: "3h ago",
    read: true,
  },
  {
    id: "n5",
    icon: MessageSquare,
    color: "text-purple-400",
    title: "Agent chat completed",
    description: "Fact-Checker analyzed 3 claims",
    time: "5h ago",
    read: true,
  },
];

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-gray-400 hover:text-white hover:bg-purple-primary/10 transition-all"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-purple-primary text-[10px] font-bold text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-purple-primary/15 bg-[#0a0a1a] backdrop-blur-xl shadow-2xl shadow-black/50 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-purple-primary/10">
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[11px] text-purple-light hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* Notifications list */}
            <div className="max-h-[360px] overflow-y-auto divide-y divide-purple-primary/5">
              {notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="h-8 w-8 text-gray-700 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">No notifications</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 p-3 hover:bg-purple-primary/5 transition-colors group ${
                      !n.read ? "bg-purple-primary/[0.03]" : ""
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg bg-purple-primary/5 flex items-center justify-center shrink-0 mt-0.5`}>
                      <n.icon className={`h-3.5 w-3.5 ${n.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-medium text-white leading-tight">
                          {n.title}
                        </div>
                        <button
                          onClick={() => dismissNotification(n.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-600 hover:text-gray-400 transition-all"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{n.description}</div>
                      <div className="text-[10px] text-gray-600 mt-1">{n.time}</div>
                    </div>
                    {!n.read && (
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-primary shrink-0 mt-2" />
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
