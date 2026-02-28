"use client";

import { motion } from "framer-motion";
import { FileText, Brain, Shield, Users } from "lucide-react";

const stats = [
  { icon: FileText, value: "10K+", label: "Papers Processed" },
  { icon: Brain, value: "4", label: "Specialized AI Agents" },
  { icon: Shield, value: "94%", label: "Avg Confidence Score" },
  { icon: Users, value: "24/7", label: "AI-Powered Support" },
];

export default function StatsStrip() {
  return (
    <section id="stats" className="relative py-16">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-purple-primary/15 bg-[#0a0a1a]/60 backdrop-blur-sm p-8"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center relative"
              >
                {i < stats.length - 1 && (
                  <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-12 bg-purple-primary/20" />
                )}
                <div className="flex justify-center mb-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-primary/15 border border-purple-primary/20 flex items-center justify-center">
                    <stat.icon className="h-5 w-5 text-purple-light" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
