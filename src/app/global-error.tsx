"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body className="bg-[#050510]">
        <div className="min-h-screen flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md"
          >
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>

            <h2 className="text-xl font-semibold text-white mb-2">
              Something went wrong
            </h2>
            <p className="text-sm text-gray-400 mb-2">
              An unexpected error occurred. Our AI agents are investigating.
            </p>
            {error.digest && (
              <p className="text-xs text-gray-600 font-mono mb-6">
                Error ID: {error.digest}
              </p>
            )}

            <div className="flex items-center gap-3 justify-center">
              <button
                onClick={reset}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-primary hover:bg-purple-600 text-white text-sm font-medium transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-purple-primary/20 text-purple-light hover:bg-purple-primary/10 text-sm font-medium transition-colors"
              >
                <Home className="h-4 w-4" />
                Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      </body>
    </html>
  );
}
