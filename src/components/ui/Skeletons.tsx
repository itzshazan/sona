"use client";

import { motion } from "framer-motion";

function Shimmer({ className }: { className?: string }) {
  return (
    <motion.div
      className={`relative overflow-hidden rounded-lg bg-purple-primary/5 ${className}`}
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.2 }}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-purple-primary/5 to-transparent" />
    </motion.div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-purple-primary/10 bg-[#0a0a1a]/60 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Shimmer className="h-10 w-10 rounded-xl" />
        <Shimmer className="h-4 w-4 rounded" />
      </div>
      <Shimmer className="h-7 w-16 rounded-lg" />
      <Shimmer className="h-3 w-24 rounded" />
      <Shimmer className="h-3 w-20 rounded" />
    </div>
  );
}

export function TableRowSkeleton({ columns = 6 }: { columns?: number }) {
  return (
    <tr className="border-b border-purple-primary/5">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-5 py-4">
          <Shimmer className={`h-4 rounded ${i === 0 ? "w-48" : "w-16"}`} />
        </td>
      ))}
    </tr>
  );
}

export function TableSkeleton({ rows = 5, columns = 6 }: { rows?: number; columns?: number }) {
  return (
    <div className="rounded-2xl border border-purple-primary/10 bg-[#0a0a1a]/60 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-purple-primary/10">
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} className="px-5 py-3 text-left">
                <Shimmer className="h-3 w-16 rounded" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <TableRowSkeleton key={i} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {/* User message */}
      <div className="flex justify-end">
        <Shimmer className="h-12 w-48 rounded-2xl" />
      </div>
      {/* Bot message */}
      <div className="flex justify-start">
        <div className="space-y-2">
          <Shimmer className="h-4 w-20 rounded" />
          <Shimmer className="h-20 w-64 rounded-2xl" />
        </div>
      </div>
      {/* User message */}
      <div className="flex justify-end">
        <Shimmer className="h-10 w-36 rounded-2xl" />
      </div>
      {/* Bot message */}
      <div className="flex justify-start">
        <div className="space-y-2">
          <Shimmer className="h-4 w-24 rounded" />
          <Shimmer className="h-16 w-56 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <Shimmer className="h-7 w-56 rounded-lg" />
        <Shimmer className="h-4 w-72 rounded" />
      </div>
      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      {/* Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TableSkeleton rows={4} columns={3} />
        </div>
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </div>
  );
}

export default Shimmer;
