"use client";

import { motion } from "framer-motion";
import { Zap } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#050510]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-14 h-14 rounded-full border-2 border-purple-primary/20 border-t-purple-primary mx-auto mb-4"
        />
        <div className="flex items-center gap-2 justify-center">
          <Zap className="h-5 w-5 text-purple-light" />
          <span className="text-lg font-bold text-white tracking-tight">Synora</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">Loading experience...</p>
      </motion.div>
    </div>
  );
}
