import React, { useEffect, useState } from 'react';
import { LogIn, UserCheck } from 'lucide-react';
import { DESIGN_ASSETS, SPLASH_ASSETS } from '../theme/designTokens';
import { AssetImage } from '../components/ui/AssetImage';

interface SplashScreenProps {
  onContinue: () => void;
  onSkipToHome: () => void;
  onAutoComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onContinue,
  onSkipToHome,
  onAutoComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isReady || !onAutoComplete) return;
    const autoTimer = window.setTimeout(() => {
      onAutoComplete();
    }, 600);
    return () => window.clearTimeout(autoTimer);
  }, [isReady, onAutoComplete]);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const assetUrls = Object.values(DESIGN_ASSETS);
    const totalTasks = assetUrls.length + 1;
    let completedTasks = 0;
    let targetProgress = 0;
    let currentDisplay = 0;

    const updateTarget = () => {
      completedTasks = Math.min(totalTasks, completedTasks + 1);
      targetProgress = Math.round((completedTasks / totalTasks) * 100);
    };

    assetUrls.forEach((src) => {
      const img = new Image();
      const finishImg = () => {
        if (!cancelled) updateTarget();
      };
      img.onload = finishImg;
      img.onerror = finishImg;
      img.src = src;
    });

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) updateTarget();
        })
        .catch(() => {
          if (!cancelled) updateTarget();
        });
    } else {
      updateTarget();
    }

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        targetProgress = 100;
      }
    }, 2500);

    const tick = () => {
      if (cancelled) return;
      if (currentDisplay < targetProgress) {
        const diff = targetProgress - currentDisplay;
        const step = Math.max(1.5, diff * 0.16);
        currentDisplay = Math.min(targetProgress, currentDisplay + step);
        const rounded = Math.round(currentDisplay);
        setProgress(rounded);
        if (rounded >= 100) {
          setIsReady(true);
          return;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-end relative overflow-hidden select-none animate-fade-scale bg-[#03131A]" style={{ direction: 'rtl' }}>
      {/* Master Reference Image as full-bleed background ensuring 100% visual match */}
      <div className="absolute inset-0 z-0">
        <AssetImage
          src={SPLASH_ASSETS.master}
          alt="شاشة تحميل خلّص بنكك المرجعية"
          className="w-full h-full object-cover object-center"
          fallbackLabel="خلّص بنكك"
        />
        {/* Subtle gradient overlay at bottom for button readability */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[32%] bg-gradient-to-t from-[#03131A]/95 via-[#03131A]/40 to-transparent pointer-events-none"
        />
      </div>

      {/* Bottom Loading Bar Fill Overlay & Entry Buttons */}
      <div className="relative z-20 px-6 pb-6 pt-2 space-y-3 text-center">
        {/* Progress bar fill matching the yellow bar in master reference */}
        <div className="relative w-full max-w-[280px] mx-auto h-5 flex items-center justify-center opacity-0 pointer-events-none">
          <div className="absolute inset-x-3.5 top-1 bottom-1 rounded-full overflow-hidden">
            <div
              style={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-[#F59E0B] via-[#FACC15] to-[#FEF08A] rounded-full transition-all duration-100 ease-linear"
            />
          </div>
        </div>

        {/* Action Buttons (Enabled when loading reaches 100%) */}
        <div
          className={`space-y-2 pt-1 transition-all duration-300 ${
            isReady ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={onContinue}
            disabled={!isReady}
            className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-[#FDE047] via-[#EAB308] to-[#CA8A04] text-[#061814] font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(234,179,8,0.38)] hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap disabled:cursor-wait"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>إنشاء حساب / تسجيل دخول</span>
          </button>

          <button
            type="button"
            onClick={onSkipToHome}
            disabled={!isReady}
            className="w-full min-h-[44px] rounded-2xl bg-[#07212B]/88 border border-[#F6C453]/55 text-[#F7F3E9] font-display font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#0B303E] active:scale-[0.98] transition-all whitespace-nowrap disabled:cursor-wait"
          >
            <UserCheck className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span>متابعة كضيف</span>
          </button>
        </div>
      </div>
    </div>
  );
};
