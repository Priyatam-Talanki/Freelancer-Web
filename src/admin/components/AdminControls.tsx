import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

export interface AdminSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
  disabled?: boolean;
}

export const AdminSelect: React.FC<AdminSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  label,
  ariaLabel,
  size = 'md',
  className = '',
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const triggerPadding = size === 'sm' ? 'px-3 py-1.5 text-xs min-h-[34px]' : 'px-3.5 py-2.5 text-sm min-h-[42px]';

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {label && (
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5146] block mb-1">
          {label}
        </span>
      )}

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || label || placeholder}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl bg-[#FBF8F1] border text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${triggerPadding} ${
          open
            ? 'border-[#A64B2A] ring-2 ring-[#A64B2A]/15 shadow-sm'
            : 'border-[#CBBFA9] hover:border-[#A64B2A]/70'
        }`}
      >
        <span className={`truncate ${selected ? 'text-[#2B231D] font-medium' : 'text-[#8A7B6D]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18 }}
          className="text-[#A64B2A] shrink-0"
        >
          <ChevronDown className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="listbox"
            data-lenis-prevent
            className="absolute left-0 right-0 mt-1.5 z-50 max-h-64 overflow-y-auto overscroll-contain rounded-2xl bg-[#FBF8F1] border border-[#CBBFA9] shadow-[0_14px_34px_rgba(43,35,29,0.16)] p-1.5 space-y-0.5"
          >
            {options.length === 0 ? (
              <div className="px-3 py-2 text-xs text-[#8A7B6D] font-mono">No options</div>
            ) : (
              options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      size === 'sm' ? 'text-xs' : 'text-sm'
                    } ${
                      isSelected
                        ? 'bg-[#2B231D] text-[#FBF8F1] font-semibold'
                        : 'text-[#2B231D] hover:bg-[#EDE5D5]'
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span
                          className={`block text-[10px] font-mono truncate ${
                            isSelected ? 'text-[#E5C384]' : 'text-[#8A7B6D]'
                          }`}
                        >
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#E5C384] shrink-0" />}
                  </button>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export interface AdminCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

export const AdminCheckbox: React.FC<AdminCheckboxProps> = ({
  checked,
  onChange,
  label,
  description,
  className = '',
}) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group flex items-start gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer select-none ${
        checked
          ? 'bg-[#F4E5DC]/60 border-[#A64B2A]/60 shadow-xs'
          : 'bg-[#FBF8F1] border-[#CBBFA9] hover:border-[#A64B2A]/50 hover:bg-[#F6F1E7]'
      } ${className}`}
    >
      <span
        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all ${
          checked
            ? 'bg-[#A64B2A] border-[#A64B2A] text-[#FBF8F1] shadow-[0_2px_8px_rgba(166,75,42,0.3)]'
            : 'bg-[#FBF8F1] border-[#B6A792] group-hover:border-[#A64B2A]'
        }`}
      >
        <motion.span
          initial={false}
          animate={{ scale: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.14 }}
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </motion.span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs sm:text-sm font-semibold text-[#2B231D] leading-snug">
          {label}
        </span>
        {description && (
          <span className="block text-[11px] text-[#5E5146] mt-0.5 leading-snug">
            {description}
          </span>
        )}
      </span>
    </button>
  );
};
