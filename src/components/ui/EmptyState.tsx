"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { clsx } from "clsx";

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  secondaryLabel,
  secondaryHref,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={clsx(
        "flex flex-col items-center justify-center text-center py-16 px-6",
        className
      )}
    >
      {/* Animated icon ring */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
        className="relative mb-6"
      >
        <div className="w-20 h-20 rounded-2xl bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center">
          <Icon className="h-9 w-9 text-purple-light" />
        </div>
        {/* Glow ring */}
        <div className="absolute inset-0 rounded-2xl animate-pulse-glow opacity-30" />
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-semibold text-white mb-2"
      >
        {title}
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="text-sm text-gray-500 max-w-sm mb-6 leading-relaxed"
      >
        {description}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex items-center gap-3"
      >
        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-purple-primary hover:bg-purple-dark text-white transition-colors glow-purple"
          >
            {actionLabel}
          </Link>
        )}
        {actionLabel && onAction && !actionHref && (
          <button
            onClick={onAction}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-purple-primary hover:bg-purple-dark text-white transition-colors glow-purple"
          >
            {actionLabel}
          </button>
        )}
        {secondaryLabel && secondaryHref && (
          <Link
            href={secondaryHref}
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-purple-primary/30 transition-colors"
          >
            {secondaryLabel}
          </Link>
        )}
      </motion.div>
    </motion.div>
  );
}
