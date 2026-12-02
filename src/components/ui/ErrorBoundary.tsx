import React from 'react';
import { BookOpen, RotateCcw, MessageCircle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Production Error Boundary — prevents blank screens if a network chunk or browser extension throws.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Webwright Studio UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F1E7] text-[#2B231D] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FBF8F1] border-2 border-[#CBBFA9] rounded-2xl p-8 text-center shadow-lg space-y-5">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#2B231D]">
              Let&apos;s reopen this page
            </h1>
            <p className="font-editorial text-sm text-[#5E5146] leading-relaxed">
              Something interrupted loading this section (often a brief network hiccup). Refreshing usually fixes it right away.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-workshop-primary w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload Website</span>
              </button>
              <a
                href="https://wa.me/918977442978"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-workshop-secondary w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#2F5233]" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
