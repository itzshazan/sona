"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What types of papers does Synora support?",
    a: "Synora supports PDF files up to 50MB, including single and multi-column layouts. It handles scientific papers from all domains — machine learning, biology, physics, social sciences, and more.",
  },
  {
    q: "How does the multi-agent system work?",
    a: "Synora uses 4 specialized AI agents: A Router Agent classifies your query, then delegates to the Summarizer (context-aware summaries), Fact-Checker (claim verification with evidence chains), Critic (methodology analysis), or Gap-Finder (research direction suggestions).",
  },
  {
    q: "What is citation validation?",
    a: "Every claim made by the AI is backed by evidence. We show the exact supporting quote, page number, and confidence score (0-100%). Claims are marked as SUPPORTED, PARTIALLY SUPPORTED, or UNSUPPORTED.",
  },
  {
    q: "How are retraction alerts handled?",
    a: "Synora checks uploaded papers against CrossRef retraction databases. Papers receive a badge: Green (verified clean), Amber (expression of concern), or Red (has been retracted), with a Gemini-generated reason summary.",
  },
  {
    q: "Is my research data secure?",
    a: "Yes. All data is processed securely. API keys are server-side only, never exposed to the frontend. We implement a multi-key failover system for reliable AI access without downtime.",
  },
  {
    q: "Can I compare multiple papers?",
    a: "Absolutely. The Method Comparison Tool extracts structured data from multiple papers and creates side-by-side comparison tables covering datasets, metrics, methodologies, and results.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-24">
      <div className="mx-auto max-w-3xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 rounded-full text-xs font-medium bg-purple-primary/10 border border-purple-primary/20 text-purple-light mb-4">
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-400">
            Everything you need to know about Synora.
          </p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 rounded-xl border border-purple-primary/10 bg-[#0a0a1a]/60 hover:border-purple-primary/25 transition-all text-left"
              >
                <span className="text-sm font-medium text-white pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-purple-light shrink-0 transition-transform duration-200 ${
                    openIndex === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 py-4 text-sm text-gray-400 leading-relaxed">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
