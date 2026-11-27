import React, { useState } from 'react';
import { Copy, Check, Lock, Unlock, UserPlus, UserMinus, Play } from 'lucide-react';
import { RoomConfig, ScreenId } from '../types/prototype';
import { AssetImage } from '../components/ui/AssetImage';
import { MobileTopBar } from '../components/ui/MobileTopBar';
import { BottomTabBar } from '../components/ui/BottomTabBar';

interface RoomLobbyScreenProps {
  room: RoomConfig;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onToggleLock: () => void;
  onToggleDemoOpponent: () => void;
  onToggleMyReady: () => void;
  onStartMatch: () => void;
  onLeaveRoom: () => void;
  onOpenNotifications?: () => void;
}

export const RoomLobbyScreen: React.FC<RoomLobbyScreenProps> = ({
  room,
  onBack,
  onNavigate,
  onToggleLock,
  onToggleDemoOpponent,
  onToggleMyReady,
  onStartMatch,
  onLeaveRoom,
  onOpenNotifications,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(room.code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const hasOpponent = room.players.length >= 2;
  const allReady = room.players.every((p) => p.isReady);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <MobileTopBar title="انتظار اللاعبين" onBack={onBack} />

      <div className="flex-1 overflow-y-auto iphone-scroll px-5 py-5 space-y-5">
        {/* Room Header Card */}
        <div className="rounded-3xl bg-[#103D33] border border-[#D4A243]/35 p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#F7F3E9]">{room.name}</h3>
              <p className="text-xs text-[#B5C7C1] mt-0.5 tabular-nums">
                مؤقت الدور: {room.turnDurationSeconds} ثانية · {room.isPrivate ? 'غرفة خاصة' : 'غرفة عامة'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleLock}
              className="min-h-[38px] px-3 rounded-xl bg-[#08231D] border border-[#D4A243]/30 text-xs font-bold text-[#E6B95E] flex items-center gap-1.5"
            >
              {room.isLocked ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>مغلقة</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>مفتوحة</span>
                </>
              )}
            </button>
          </div>

          {/* Room Code Badge */}
          <div className="pt-2 border-t border-[#F7F3E9]/10 flex items-center justify-between">
            <span className="text-xs text-[#B5C7C1]">رمز الغرفة:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold tracking-wider text-[#E6B95E] tabular-nums">
                {room.code}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="min-h-[34px] px-3 rounded-lg bg-[#08231D] border border-[#F7F3E9]/15 text-xs text-[#F7F3E9] flex items-center gap-1 hover:border-[#D4A243]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Players List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xs font-semibold text-[#B5C7C1]">
              اللاعبون في الغرفة ({room.players.length}/2)
            </h3>
            <button
              type="button"
              onClick={onToggleDemoOpponent}
              className="min-h-[34px] px-3 rounded-xl bg-[#08231D] border border-[#F7F3E9]/15 text-xs text-[#38BDF8] flex items-center gap-1 hover:border-[#38BDF8]"
            >
              {hasOpponent ? <UserMinus className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
              <span>{hasOpponent ? 'إزالة الخصم التجريبي' : 'إضافة خصم تجريبي'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {room.players.map((p, idx) => (
              <div
                key={p.id}
                className="rounded-2xl bg-[#103D33] border border-[#F7F3E9]/10 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <AssetImage
                    src={p.avatar}
                    alt={p.name}
                    className="w-11 h-11 rounded-xl object-cover border border-[#D4A243]/30 shrink-0"
                    fallbackLabel={p.name}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#F7F3E9]">
                        {p.name}
                      </span>
                      {p.isHost && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D4A243]/20 text-[#E6B95E] border border-[#D4A243]/40">
                          المضيف
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#B5C7C1] mt-0.5">
                      {p.isReady ? 'جاهز للمباراة' : 'في الانتظار...'}
                    </p>
                  </div>
                </div>

                {idx === 0 ? (
                  <button
                    type="button"
                    onClick={onToggleMyReady}
                    className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold transition-colors ${
                      p.isReady
                        ? 'bg-[#10B981]/20 border border-[#10B981]/50 text-[#34D399]'
                        : 'bg-[#08231D] border border-[#F7F3E9]/20 text-[#F7F3E9]'
                    }`}
                  >
                    {p.isReady ? 'جاهز ✓' : 'إعلان الجاهزية'}
                  </button>
                ) : (
                  <span
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl ${
                      p.isReady ? 'text-[#34D399] bg-[#10B981]/15' : 'text-[#B5C7C1]'
                    }`}
                  >
                    {p.isReady ? 'جاهز' : 'غير جاهز'}
                  </span>
                )}
              </div>
            ))}

            {!hasOpponent && (
              <div className="rounded-2xl border border-dashed border-[#F7F3E9]/20 p-4 text-center text-xs text-[#B5C7C1]">
                بانتظار انضمام لاعب آخر... انقر على (إضافة خصم تجريبي) للأعلى للمحاكمة.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 p-4 border-t border-[#F7F3E9]/10 bg-[#071F19]/90 space-y-2.5">
        <button
          type="button"
          disabled={!hasOpponent || !allReady}
          onClick={onStartMatch}
          className={`w-full min-h-[48px] rounded-2xl font-display font-bold text-base flex items-center justify-center gap-2 transition-all ${
            hasOpponent && allReady
              ? 'bg-[#D4A243] text-[#061814] hover:bg-[#E6B95E]'
              : 'bg-[#08231D] text-[#B5C7C1]/50 border border-[#F7F3E9]/10 cursor-not-allowed'
          }`}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>بدء اللعب</span>
        </button>

        <button
          type="button"
          onClick={onLeaveRoom}
          className="w-full min-h-[38px] text-xs font-medium text-[#F87171] hover:underline"
        >
          مغادرة الغرفة
        </button>
      </div>

      <BottomTabBar
        currentScreen="room-lobby"
        onNavigate={onNavigate}
        onOpenNotifications={onOpenNotifications}
      />
    </div>
  );
};
