import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { setSmoothScrollPaused } from '../../lib/smoothScroll';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'lg',
  className,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSmoothScrollPaused(true);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      setSmoothScrollPaused(false);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const maxWidthClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
    '2xl': 'max-w-4xl',
    '4xl': 'max-w-6xl',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain"
        >
          {/* Smooth Ink Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2B231D]/55 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Liquid-Spring Stationery Sheet Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 29, mass: 0.65 }}
            className={cn(
              'relative w-full bg-[#FBF8F1] border-2 border-[#CBBFA9] rounded-2xl shadow-book z-10 overflow-hidden my-8',
              maxWidthClasses[maxWidth],
              className
            )}
            role="dialog"
            aria-modal="true"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#A64B2A] via-[#C28B37] to-[#2F5233]" />

            {(title || subtitle) && (
              <div className="flex items-start justify-between p-5 sm:p-6 border-b border-[#D8CCB8] bg-[#F6F1E7]">
                <div>
                  {typeof title === 'string' ? (
                    <h3 className="text-xl font-serif font-bold text-[#2B231D] tracking-tight">
                      {title}
                    </h3>
                  ) : (
                    title
                  )}
                  {subtitle && (
                    <p className="text-sm text-[#5E5146] mt-1 leading-relaxed">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 text-[#5E5146] hover:text-[#2B231D] hover:bg-[#EDE5D5] rounded-lg transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div data-lenis-prevent className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
