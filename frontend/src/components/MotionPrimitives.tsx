import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  id?: string;
}

export function Reveal({ children, delay = 0, className = "", y = 18, id }: RevealProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      id={id}
      className={className}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function BotanicalLeaf({
  className = "",
  rotate = 0,
  floatDelay = 0
}: {
  className?: string;
  rotate?: number;
  floatDelay?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ color: "var(--leaf-color)", opacity: "var(--leaf-opacity)" }}
      initial={{ rotate }}
      animate={
        prefersReduced
          ? { rotate }
          : { y: [0, -8, 0], rotate: [rotate, rotate + 4, rotate] }
      }
      transition={{
        duration: 6.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay: floatDelay
      }}
    >
      <path
        d="M12 68C14 34 36 14 68 12C66 44 46 66 12 68Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
      <path
        d="M14 66L62 18M32 48L28 32M42 38L38 24M38 42L54 44M48 32L60 34"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
