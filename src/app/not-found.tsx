"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#050510] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        {/* Glowing 404 */}
        <div className="relative mb-8">
          <div className="text-[120px] font-black text-transparent bg-clip-text bg-gradient-to-b from-purple-primary to-purple-primary/20 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 bg-purple-primary/10 blur-3xl rounded-full" />
        </div>

        <div className="flex items-center gap-2 justify-center mb-3">
          <Zap className="h-5 w-5 text-purple-light" />
          <span className="text-lg font-bold text-white tracking-tight">
            Synora
          </span>
        </div>

        <h2 className="text-xl font-semibold text-white mb-2">
          Page Not Found
        </h2>
        <p className="text-sm text-gray-400 mb-8">
          The research paper you&apos;re looking for doesn&apos;t exist in our
          database. It may have been moved or removed.
        </p>

        <div className="flex items-center gap-3 justify-center">
          <Link
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-primary hover:bg-purple-600 text-white text-sm font-medium transition-colors"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-purple-primary/20 text-purple-light hover:bg-purple-primary/10 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
