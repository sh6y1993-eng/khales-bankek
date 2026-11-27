import React from 'react';
import { ScreenId } from '../types/prototype';
import { MODE_SELECT_ASSETS } from '../theme/designTokens';
import { BottomTabBar } from '../components/ui/BottomTabBar';

interface ModeSelectScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onStartTutorial: () => void;
  onOpenNotifications?: () => void;
}

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({
  onBack,
  onNavigate,
  onStartTutorial,
  onOpenNotifications,
}) => {
  return (
    <div
      style={{
        backgroundImage: `url('${MODE_SELECT_ASSETS.background}')`,
      }}
      className="flex-1 flex flex-col min-h-0 relative bg-[#021924] bg-cover bg-center bg-no-repeat select-none overflow-hidden"
    >
      {/* Top Bar matching reference */}
      <header className="shrink-0 flex items-center justify-between px-4 pt-3 pb-2 relative z-10">
        <button
          type="button"
          onClick={onBack}
          aria-label="رجوع"
          className="w-10 h-10 rounded-full bg-[#04202B]/80 border border-white/20 flex items-center justify-center text-white active:scale-95 transition-transform shadow-md"
        >
          <img
            src={MODE_SELECT_ASSETS.backArrow}
            alt="رجوع"
            className="w-5 h-5 object-contain pointer-events-none"
          />
        </button>

        <div className="flex-1 flex justify-center">
          <div className="h-9 flex items-center justify-center">
            <img
              src={MODE_SELECT_ASSETS.screenTitle}
              alt="أوضاع اللعب"
              className="h-full w-auto object-contain pointer-events-none drop-shadow-md"
            />
          </div>
        </div>

        <div className="w-10" aria-hidden="true" />
      </header>

      {/* Main Content: 3 Mode Cards matching reference design */}
      <div className="flex-1 overflow-y-auto iphone-scroll px-5 py-4 space-y-4 flex flex-col justify-center relative z-10">
        
        {/* 1. Online Play Card (Red with Crown) */}
        <div className="relative pt-2">
          {/* Absolute Crown Badge matching reference */}
          <div className="absolute -top-3 right-6 z-20 w-14 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(251,191,36,0.85)]">
            <img
              src={MODE_SELECT_ASSETS.onlineCrown}
              alt="تاج"
              className="w-full h-full object-contain"
            />
          </div>

          <div
            onClick={() => onNavigate('multiplayer-hub')}
            className="relative w-full cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_10px_24px_rgba(0,0,0,0.6)]"
          >
            <img
              src={MODE_SELECT_ASSETS.onlineCard}
              alt="لعب أونلاين"
              className="w-full h-auto object-contain pointer-events-none"
            />
          </div>
        </div>

        {/* 2. Play With Friend Card (Blue) */}
        <div
          onClick={() => onNavigate('create-room')}
          className="relative w-full cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_10px_24px_rgba(0,0,0,0.6)]"
        >
          <img
            src={MODE_SELECT_ASSETS.friendCard}
            alt="لعب مع صديق"
            className="w-full h-auto object-contain pointer-events-none"
          />
        </div>

        {/* 3. Versus Computer Card (Green) */}
        <div
          onClick={() => onNavigate('ai-setup')}
          className="relative w-full cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_10px_24px_rgba(0,0,0,0.6)]"
        >
          <img
            src={MODE_SELECT_ASSETS.computerCard}
            alt="ضد الكمبيوتر"
            className="w-full h-auto object-contain pointer-events-none"
          />
        </div>

        {/* Quick Tutorial Toggle Link */}
        <button
          type="button"
          onClick={onStartTutorial}
          className="w-full py-2.5 px-3 rounded-xl bg-[#04202B]/80 border border-[#D4A243]/30 text-center text-[11px] font-bold text-[#F7F3E9] hover:bg-[#0A303D] transition-colors shadow"
        >
          📖 تفعيل وضع التدريب التعليمي خطوة بخطوة (بدون وقت)
        </button>
      </div>

      {/* Unified Bottom Tab Bar */}
      <BottomTabBar
        currentScreen="mode-select"
        onNavigate={onNavigate}
        onOpenNotifications={onOpenNotifications}
      />
    </div>
  );
};
