import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';

interface NotificationsSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenRules: () => void;
}

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({
  open,
  onClose,
  onOpenRules,
}) => {
  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-end bg-black/65 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[78%] rounded-t-3xl bg-[#072530] border-t border-[#22D3EE]/40 p-5 space-y-4 shadow-2xl animate-sheet-up overflow-y-auto iphone-scroll text-right"
        style={{ direction: 'rtl' }}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <h2 className="font-display text-base font-extrabold text-white">
            الإشعارات والرسائل
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#CBD5E1] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {[
            'انطلق الموسم الأول بمكافآت وجوائز حصرية!',
            'لديك مهمتان يوميتان جاهزتان للاستلام.',
            'دليل قواعد ترتيب الأوراق محدّث وجاهز للمراجعة.',
          ].map((note, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#041820] border border-white/10 p-3 flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              <p className="text-xs text-white leading-relaxed">{note}</p>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRules();
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#0B3948] border border-[#22D3EE]/40 text-xs font-bold text-[#FACC15]"
          >
            فتح دليل قواعد اللعب
          </button>
        </div>
      </div>
    </div>
  );
};
