import React from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { notifications, removeToast } = usePlatform();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-6 right-6 z-[110] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.map((toast) => {
        const icons = {
          success: <CheckCircle2 className="w-5 h-5 text-[#2F5233] shrink-0 mt-0.5" />,
          error: <AlertCircle className="w-5 h-5 text-[#A64B2A] shrink-0 mt-0.5" />,
          warning: <AlertCircle className="w-5 h-5 text-[#C28B37] shrink-0 mt-0.5" />,
          info: <Info className="w-5 h-5 text-[#5E5146] shrink-0 mt-0.5" />,
        };

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-4 bg-[#FBF8F1] border border-[#CBBFA9] rounded-xl shadow-paper-lg text-left"
          >
            {icons[toast.type]}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-serif font-bold text-[#2B231D]">{toast.title}</h4>
              <p className="text-xs text-[#5E5146] mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-[#8A7B6D] hover:text-[#2B231D] p-1 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
