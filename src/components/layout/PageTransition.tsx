import React from 'react';
import { motion } from 'framer-motion';

export type TransitionType =
  | 'home-spring'
  | 'services-slide-up'
  | 'portfolio-mask'
  | 'pricing-pop'
  | 'process-slide-left'
  | 'about-blur'
  | 'contact-radial';

export interface PageTransitionProps {
  children: React.ReactNode;
  type?: TransitionType;
}

/**
 * Clean, GPU-light fade transition that never traps CSS `position: sticky`
 * inside a persistent transform container.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};
