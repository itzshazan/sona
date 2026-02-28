"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Dr. Sarah Chen",
    role: "ML Researcher, Stanford",
    quote:
      "Synora transformed how our lab validates citations. We went from manually checking 200+ references to automated verification in minutes.",
    rating: 5,
  },
  {
    name: "James Rodriguez",
    role: "PhD Student, MIT",
    quote:
      "The multi-agent system is incredible. Having specialized agents for summarization, fact-checking, and gap analysis saves me hours every day.",
    rating: 5,
  },
  {
    name: "Prof. Aisha Patel",
    role: "Computational Biology, Oxford",
    quote:
      "The DAG visualization makes every step of the research pipeline transparent. My students can finally see how AI processes their papers.",
    rating: 5,
  },
  {
    name: "Michael Zhang",
    role: "Industry Researcher, Google DeepMind",
    quote:
      "We integrated Synora into our paper review workflow. The research gap finder identified 3 novel directions we hadn't considered.",
    rating: 5,
  },
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="relative py-24">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-purple-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 rounded-full text-xs font-medium bg-purple-primary/10 border border-purple-primary/20 text-purple-light mb-4">
            TESTIMONIALS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Trusted by Researchers{" "}
            <span className="bg-gradient-to-r from-purple-light to-purple-primary bg-clip-text text-transparent">
              Worldwide
            </span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            See what leading researchers say about their experience with Synora.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-2xl border border-purple-primary/10 bg-[#0a0a1a]/60 backdrop-blur-sm p-6 hover:border-purple-primary/25 transition-all"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star
                    key={j}
                    className="h-4 w-4 fill-purple-light text-purple-light"
                  />
                ))}
              </div>
              {/* Quote */}
              <p className="text-sm text-gray-300 leading-relaxed mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>
              {/* Author */}
              <div>
                <div className="text-sm font-medium text-white">{t.name}</div>
                <div className="text-xs text-gray-500">{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
