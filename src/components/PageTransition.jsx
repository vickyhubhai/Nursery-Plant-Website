import { motion, useReducedMotion } from "framer-motion";
import { botanicalEase } from "./Motion";

/**
 * Wraps each route in a short, calm entrance. Exit timing is kept shorter
 * than the loader and the header animation so navigation never feels gated.
 */
export function PageTransition({ children }) {
  const reduce = useReducedMotion();

  if (reduce) return <div>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.2, ease: botanicalEase } }}
      transition={{ duration: 0.45, ease: botanicalEase }}
    >
      {children}
    </motion.div>
  );
}
