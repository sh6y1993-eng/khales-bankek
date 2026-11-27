import React from 'react';
import { ScreenId } from '../../types/prototype';
import { HOME_SCREEN_ASSETS } from '../../theme/designTokens';

interface BottomTabBarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onOpenNotifications?: () => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  onNavigate,
  onOpenNotifications,
}) => {
  return (
    <div className="relative z-10 shrink-0 h-[62px] px-2 flex items-center justify-center bg-[#01141D]/90 border-t border-white/5">
      <div className="relative w-full max-w-[400px] h-full flex items-center justify-center">
        <img
          src={HOME_SCREEN_ASSETS.bottomNavBar}
          alt="شريط التنقل السفلي"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none drop-shadow-[0_-4px_16px_rgba(0,0,0,0.8)]"
        />
        <div className="relative z-20 w-full grid grid-cols-4 px-3 h-full">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="الرئيسية"
            className="flex items-center justify-center h-full active:scale-95 transition-transform cursor-pointer"
          />
          <button
            type="button"
            onClick={() => onNavigate('multiplayer-hub')}
            aria-label="الأصدقاء"
            className="flex items-center justify-center h-full active:scale-95 transition-transform cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              if (onOpenNotifications) {
                onOpenNotifications();
              } else {
                onNavigate('home');
              }
            }}
            aria-label="الرسائل"
            className="flex items-center justify-center h-full active:scale-95 transition-transform cursor-pointer"
          />
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="الإعدادات"
            className="flex items-center justify-center h-full active:scale-95 transition-transform cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
