import React from "react";
import { motion } from "framer-motion";

export default function GlassCard({ children, style }) {
  return (
    <motion.div
      className="glass-card"
      style={style}
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
