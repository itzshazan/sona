"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-purple-primary/20 rounded-full blur-[150px]" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-dark/30 rounded-full blur-[100px]" />
        <div className="absolute top-40 right-1/4 w-[200px] h-[200px] bg-purple-light/10 rounded-full blur-[80px]" />
      </div>

      {/* Animated arc / ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] pointer-events-none">
        <div className="absolute inset-0 rounded-full border border-purple-primary/10 animate-spin" style={{ animationDuration: "30s" }} />
        <div className="absolute inset-8 rounded-full border border-purple-primary/5 animate-spin" style={{ animationDuration: "25s", animationDirection: "reverse" }} />
        <div className="absolute inset-16 rounded-full border border-purple-primary/5 animate-spin" style={{ animationDuration: "35s" }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-primary/30 bg-purple-primary/10 text-purple-light text-sm mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-purple-light animate-pulse" />
          AI-Powered Research Assistant
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight"
        >
          <span className="text-white">Where Research</span>
          <br />
          <span className="bg-gradient-to-r from-purple-light via-purple-primary to-purple-light bg-clip-text text-transparent animate-gradient">
            Lives, Breathes &amp; Reproduces
          </span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed"
        >
          Convert static scientific papers into executable, verifiable, and
          shareable research workflows powered by multi-agent AI.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/register"
            className="group flex items-center gap-2 px-8 py-3.5 rounded-full bg-purple-primary hover:bg-purple-primary/90 text-white font-medium transition-all glow-purple-strong"
          >
            Start Researching
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="#features"
            className="flex items-center gap-2 px-8 py-3.5 rounded-full border border-purple-primary/30 text-gray-300 hover:text-white hover:border-purple-primary/60 transition-all"
          >
            <Play className="h-4 w-4" />
            See How It Works
          </Link>
        </motion.div>

        {/* Floating visual elements */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-16 relative"
        >
          {/* Mock dashboard preview */}
          <div className="relative max-w-4xl mx-auto rounded-2xl border border-purple-primary/20 bg-[#0a0a1a]/80 backdrop-blur-sm p-1 glow-purple overflow-hidden">
            <div className="rounded-xl bg-[#0d0d20] p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <span className="ml-3 text-xs text-gray-500">synora.ai/dashboard</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 h-48 rounded-lg bg-purple-primary/5 border border-purple-primary/10 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-lg bg-purple-primary/20 mx-auto mb-3 flex items-center justify-center">
                      <Play className="h-5 w-5 text-purple-light" />
                    </div>
                    <p className="text-sm text-gray-500">Workflow DAG Visualization</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="h-[88px] rounded-lg bg-purple-primary/5 border border-purple-primary/10 p-3">
                    <div className="text-xs text-gray-500 mb-1">Papers Analyzed</div>
                    <div className="text-2xl font-bold text-purple-light">247</div>
                  </div>
                  <div className="h-[88px] rounded-lg bg-purple-primary/5 border border-purple-primary/10 p-3">
                    <div className="text-xs text-gray-500 mb-1">Confidence Avg</div>
                    <div className="text-2xl font-bold text-green-400">94.2%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Gradient fade at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050510] to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}
