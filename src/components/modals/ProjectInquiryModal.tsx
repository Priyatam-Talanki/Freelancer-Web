import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '../ui/Modal';
import {
  MessageCircle,
  Feather,
  Info,
  Check,
  AlertCircle,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { copyToClipboard } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { usePlatform } from '../../context/PlatformContext';

export interface ProjectInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: string;
}

const WHATSAPP_PHONE = '918977442978';

const PROJECT_TYPES = [
  'Launch Website (₹5,000)',
  'Business Website (₹8,000)',
  'Professional Website (₹15,000)',
  'E-Commerce Store (Starting at ₹30,000)',
  'PaaS — Product as a Service (Starting at ₹50,000)',
  'Custom Web Application (Starting at ₹60,000)',
  'SaaS — Software as a Service (Starting at ₹80,000)',
  'Website Redesign / Friendly UI Refresh',
  'Speed Optimization / Maintenance',
  'Custom Web Solution',
];

export const ProjectInquiryModal: React.FC<ProjectInquiryModalProps> = ({
  isOpen,
  onClose,
  initialPlan,
}) => {
  const { user } = useAuth();
  const { addInquiry } = usePlatform();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [selectedPackage, setSelectedPackage] = useState('');
  const [description, setDescription] = useState('');

  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedPreparedText, setCopiedPreparedText] = useState(false);
  const [clipboardError, setClipboardError] = useState(false);
  const [showManualCopy, setShowManualCopy] = useState(false);
  const [fallbackLink, setFallbackLink] = useState<{ url: string; label: string } | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'info' | 'warning';
    title: string;
    text: string;
  } | null>(null);

  const manualTextAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setValidationError('');
      setStatusNotice(null);
      setFallbackLink(null);
      setCopiedPreparedText(false);
      setClipboardError(false);
      setShowManualCopy(false);
      setIsSubmitting(false);

      if (user?.name && !fullName.trim()) {
        setFullName(user.name);
      }

      if (initialPlan) {
        setSelectedPackage(initialPlan);
        const match = PROJECT_TYPES.find((p) =>
          p.toLowerCase().includes(initialPlan.toLowerCase().split(' ')[0])
        );
        if (match) {
          setProjectType(match);
        }
      }
    }
  }, [isOpen, initialPlan, user]);

  const validateForm = (): boolean => {
    if (!fullName.trim()) {
      setValidationError('Please enter your full name.');
      return false;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setValidationError('Please enter a valid phone or WhatsApp number.');
      return false;
    }
    if (!description.trim() || description.trim().length < 5) {
      setValidationError('Please write a short note about your project (at least 5 characters).');
      return false;
    }
    setValidationError('');
    return true;
  };

  const buildStructuredMessage = (): string => {
    return [
      `*PROJECT INQUIRY — Orion*`,
      ``,
      `*Client Details:*`,
      `• Name: ${fullName.trim() || '(Pending Name)'}`,
      user?.email ? `• Account Email: ${user.email}` : null,
      `• WhatsApp / Phone: ${phone.trim() || '(Pending Phone)'}`,
      ``,
      `*Project Scope:*`,
      `• Project Type: ${projectType}`,
      selectedPackage.trim() ? `• Selected Tier / Budget: ${selectedPackage.trim()}` : null,
      ``,
      `*Description & Requirements:*`,
      description.trim() || '(Pending Description)',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopyPreparedText = async () => {
    const text = buildStructuredMessage();
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedPreparedText(true);
      setClipboardError(false);
      setTimeout(() => setCopiedPreparedText(false), 3000);
    } else {
      setClipboardError(true);
      setShowManualCopy(true);
      setTimeout(() => {
        if (manualTextAreaRef.current) {
          manualTextAreaRef.current.focus();
          manualTextAreaRef.current.select();
        }
      }, 100);
    }
  };

  const handleSelectAllManualText = () => {
    if (manualTextAreaRef.current) {
      manualTextAreaRef.current.focus();
      manualTextAreaRef.current.select();
    }
  };

  const handleWhatsAppSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    addInquiry({
      fullName: fullName.trim(),
      email: user?.email,
      phone: phone.trim(),
      projectType,
      selectedPackage: selectedPackage.trim() || undefined,
      description: description.trim(),
    });
    const structuredText = buildStructuredMessage();
    const encodedText = encodeURIComponent(structuredText);
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodedText}`;

    try {
      const opened = window.open(whatsappUrl, '_blank');
      if (!opened) {
        setFallbackLink({ url: whatsappUrl, label: 'Click to Open WhatsApp Chat' });
      }
    } catch {
      setFallbackLink({ url: whatsappUrl, label: 'Click to Open WhatsApp Chat' });
    } finally {
      setIsSubmitting(false);
    }

    setStatusNotice({
      type: 'info',
      title: 'One Last Step in WhatsApp:',
      text: 'WhatsApp has opened with your pre-filled project inquiry. Please press "Send" inside WhatsApp so we receive your message directly.',
    });
  };

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] focus:ring-2 focus:ring-[#A64B2A]/15 px-3.5 py-2.5 text-sm text-[#2B231D] placeholder:text-[#8A7B6D] rounded-xl outline-none transition-all';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <Feather className="w-5 h-5 text-[#A64B2A]" />
          <span className="font-serif font-bold text-xl text-[#2B231D]">
            WhatsApp Project Inquiry
          </span>
        </div>
      }
      subtitle="Fill in your project details below to open a pre-written WhatsApp message directly with our studio."
      maxWidth="lg"
    >
      <form onSubmit={handleWhatsAppSubmit} className="space-y-4 text-left">
        {/* Full Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Aditi Rao"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
              WhatsApp / Phone Number *
            </label>
            <input
              type="tel"
              required
              placeholder="e.g. +91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Project Type & Selected Package */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
              Project Type *
            </label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className={inputClass}
            >
              {PROJECT_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
              Selected Package / Budget (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Business (₹8,000)"
              value={selectedPackage}
              onChange={(e) => setSelectedPackage(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Project Description */}
        <div>
          <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
            Tell Us About Your Project *
          </label>
          <textarea
            rows={4}
            required
            placeholder="What is your business or idea? What pages or features would help your visitors most?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} leading-relaxed`}
          />
        </div>

        {/* Validation Error */}
        {validationError && (
          <div className="p-3 bg-[#F4E5DC] border border-[#A64B2A] rounded-xl flex items-center gap-2 text-xs text-[#863A1F] font-medium">
            <AlertCircle className="w-4 h-4 text-[#A64B2A] shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Status Notice */}
        {statusNotice && (
          <div className="p-3.5 bg-[#E5EFE6] border border-[#2F5233]/40 rounded-xl flex items-start gap-2.5 text-xs text-[#2B231D]">
            <Info className="w-4 h-4 text-[#2F5233] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold block text-[#2F5233]">{statusNotice.title}</span>
              <span className="leading-relaxed">{statusNotice.text}</span>
            </div>
          </div>
        )}

        {/* Fallback Direct Link */}
        {fallbackLink && (
          <div className="p-3 bg-[#F7EFE0] border border-[#C28B37] rounded-xl flex items-center justify-between text-xs text-[#2B231D]">
            <span>Didn&apos;t open automatically?</span>
            <a
              href={fallbackLink.url}
              target="_blank"
              rel="noreferrer"
              className="underline font-bold text-[#A64B2A] flex items-center gap-1"
            >
              <span>{fallbackLink.label}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Clipboard Error */}
        {clipboardError && (
          <div className="p-3 bg-[#F7EFE0] border border-[#C28B37] rounded-xl flex items-start gap-2 text-xs text-[#2B231D]">
            <AlertCircle className="w-4 h-4 text-[#C28B37] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Clipboard Access Blocked</span>
              <span>Please select and copy the prepared text manually below.</span>
            </div>
          </div>
        )}

        {/* How Direct Inquiries Work + Copy Brief */}
        <div className="p-3.5 bg-[#F6F1E7] border border-[#D8CCB8] rounded-xl space-y-2.5">
          <div className="flex items-start justify-between gap-3 text-xs text-[#5E5146]">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[#2F5233] shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong className="text-[#2B231D]">How this works:</strong> Clicking below opens WhatsApp (`+91 89774 42978`) with your brief filled in—just press Send to deliver it.
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleCopyPreparedText}
                className="px-2.5 py-1.5 rounded-lg bg-[#FBF8F1] border border-[#CBBFA9] hover:border-[#A64B2A] text-[#2B231D] transition-colors flex items-center gap-1 text-[11px] font-mono cursor-pointer"
                title="Copy Prepared Message"
              >
                {copiedPreparedText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2F5233]" />
                    <span className="text-[#2F5233] font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowManualCopy(!showManualCopy)}
                className="p-1.5 rounded-lg bg-[#FBF8F1] border border-[#CBBFA9] hover:border-[#A64B2A] text-[#5E5146] cursor-pointer"
                title="Preview Prepared Message"
              >
                {showManualCopy ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {showManualCopy && (
            <div className="pt-2.5 border-t border-dashed border-[#D8CCB8] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#8A7B6D]">
                <span>PREPARED WHATSAPP MESSAGE:</span>
                <button
                  type="button"
                  onClick={handleSelectAllManualText}
                  className="text-[#A64B2A] hover:underline font-bold cursor-pointer"
                >
                  Select All
                </button>
              </div>
              <textarea
                ref={manualTextAreaRef}
                readOnly
                rows={5}
                value={buildStructuredMessage()}
                className="w-full bg-[#FBF8F1] border border-[#D8CCB8] rounded-lg p-2.5 text-xs font-mono text-[#2B231D] outline-none select-all"
              />
              <div className="text-[11px] font-mono text-[#8A7B6D]">
                Studio WhatsApp: <span className="text-[#2B231D]">+91 89774 42978</span>
              </div>
            </div>
          )}
        </div>

        {/* Single Clear WhatsApp Submit Button */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#2F5233] hover:bg-[#223D25] disabled:opacity-50 text-[#FBF8F1] py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Inquiry via WhatsApp</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectInquiryModal;
