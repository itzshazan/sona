"use client";

import { motion } from "framer-motion";
import {
  Upload,
  SplitSquareVertical,
  ShieldCheck,
  GitBranch,
  Lightbulb,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "PDF Upload & Processing",
    description:
      "Drag-drop scientific papers. AI extracts, chunks, and embeds content into vector space automatically with real-time progress tracking.",
    color: "from-green-400 to-emerald-600",
    iconBg: "bg-green-500/10 border-green-500/20",
    iconColor: "text-green-400",
  },
  {
    icon: SplitSquareVertical,
    title: "Split-Screen Paper Viewer",
    description:
      "60/40 split — PDF viewer with highlights on the left, multi-agent AI chat on the right. Citations auto-highlight in the PDF.",
    color: "from-blue-400 to-cyan-600",
    iconBg: "bg-blue-500/10 border-blue-500/20",
    iconColor: "text-blue-400",
  },
  {
    icon: ShieldCheck,
    title: "Citation Validation",
    description:
      "Every AI claim comes with evidence chain, confidence scores, supporting quotes, and retraction alerts via CrossRef integration.",
    color: "from-amber-400 to-orange-600",
    iconBg: "bg-amber-500/10 border-amber-500/20",
    iconColor: "text-amber-400",
  },
  {
    icon: GitBranch,
    title: "Workflow DAG Visualization",
    description:
      "See every processing step as an interactive node graph. Upload → Extract → Chunk → Embed → Query → Validate — all visible.",
    color: "from-purple-400 to-violet-600",
    iconBg: "bg-purple-500/10 border-purple-500/20",
    iconColor: "text-purple-400",
  },
  {
    icon: Lightbulb,
    title: "Research Gap Finder",
    description:
      "AI analyzes limitations and future work sections to suggest 3-5 novel research directions with feasibility scores.",
    color: "from-pink-400 to-rose-600",
    iconBg: "bg-pink-500/10 border-pink-500/20",
    iconColor: "text-pink-400",
  },
  {
    icon: BarChart3,
    title: "Method Comparison Tool",
    description:
      "Compare methodologies across multiple papers with structured tables. Datasets, metrics, results — side by side.",
    color: "from-teal-400 to-cyan-600",
    iconBg: "bg-teal-500/10 border-teal-500/20",
    iconColor: "text-teal-400",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="relative py-24">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-primary/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 rounded-full text-xs font-medium bg-purple-primary/10 border border-purple-primary/20 text-purple-light mb-4">
            POWERFUL FEATURES
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Everything You Need to{" "}
            <span className="bg-gradient-to-r from-purple-light to-purple-primary bg-clip-text text-transparent">
              Revolutionize Research
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Six powerful tools working together to make scientific research
            executable, verifiable, and reproducible.
          </p>
        </motion.div>

        {/* Feature cards grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative rounded-2xl border border-purple-primary/10 bg-[#0a0a1a]/60 backdrop-blur-sm p-6 hover:border-purple-primary/30 transition-all duration-300"
            >
              {/* Hover glow */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative z-10">
                <div
                  className={`w-12 h-12 rounded-xl ${feature.iconBg} border flex items-center justify-center mb-4`}
                >
                  <feature.icon className={`h-6 w-6 ${feature.iconColor}`} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
