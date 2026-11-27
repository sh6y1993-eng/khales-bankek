import React, { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  MessageSquare,
  HelpCircle,
  LogOut,
  Sparkles,
  ArrowUpDown,
  Lock,
  GraduationCap,
} from 'lucide-react';
import {
  CardSelectionSource,
  PlayingCardData,
  PrototypeBoardState,
} from '../types/prototype';
import { TABLE_ASSETS } from '../theme/designTokens';
import {
  canMoveCardToDoor,
  canPlayCardToCenter,
  canEndPlayerTurn,
} from '../services/prototypeGameController';
import { getTutorialStep, TUTORIAL_STEPS } from '../services/tutorialController';
import { soundFx } from '../utils/soundFx';

interface Table3DGameBoardProps {
  board: PrototypeBoardState;
  playerName: string;
  playerAvatar: string;
  largeCardText: boolean;
  onSelectCard: (card: PlayingCardData, source: CardSelectionSource) => void;
  onPlayToCenter: (pileIndex: number) => void;
  onMoveToDoor: (doorIndex: number) => void;
  onDrawCard: () => void;
  onSortHand: () => void;
  onEndTurn: () => void;
  onResetBoard: () => void;
  onRequestExit: () => void;
  onOpenRules: () => void;
  onSimulateOutcome: (winner: 'player' | 'opponent') => void;
  onSwitchToClassic: () => void;
}

const QUICK_CHAT_PHRASES = [
  'كفو يا الذيب! 🐺',
  'خلّص بنكك وعطنا الصافي! 🏦',
  'الحظ ماشي معك ما شاء الله! 🍀',
  'ركّز باللعب يا بطل! 🎯',
  'دورك يا الحبيب! ⏱️',
  'ما عليه، الجايات أكثر! 🔥',
];

export const Table3DGameBoard: React.FC<Table3DGameBoardProps> = ({
  board,
  playerName,
  playerAvatar,
  largeCardText,
  onSelectCard,
  onPlayToCenter,
  onMoveToDoor,
  onDrawCard,
  onSortHand,
  onEndTurn,
  onResetBoard,
  onRequestExit,
  onOpenRules,
  onSimulateOutcome,
  onSwitchToClassic,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [activeSpeech, setActiveSpeech] = useState<{ text: string; sender: 'player' | 'saud' } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [boardWidth, setBoardWidth] = useState(393);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setBoardWidth(el.clientWidth || 393);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setBoardWidth(entry.contentRect.width);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isPlayerTurn = board.turnOwner === 'player';
  const hasSelected = board.selected !== null;
  const topBankCard = board.playerBank[board.playerBank.length - 1] ?? null;

  const isTutorial = Boolean(board.isTutorial);
  const tutorialStep = isTutorial ? getTutorialStep(board) : null;
  const tutorialTarget = tutorialStep?.target ?? null;
  const isTargetBank =
    isTutorial && isPlayerTurn && tutorialTarget?.zone === 'bank';
  const isTargetEndTurn =
    isTutorial && isPlayerTurn && tutorialTarget?.zone === 'end-turn';
  const isTargetCenter = (idx: number) =>
    isTutorial &&
    isPlayerTurn &&
    tutorialTarget?.zone === 'center' &&
    tutorialTarget.pileIndex === idx;
  const isTargetDoor = (doorIndex: number) =>
    isTutorial &&
    isPlayerTurn &&
    tutorialTarget?.zone === 'door' &&
    tutorialTarget.doorIndex === doorIndex;
  const isTargetHandCard = (cardId: string) =>
    isTutorial &&
    isPlayerTurn &&
    tutorialTarget?.zone === 'hand' &&
    tutorialTarget.cardId === cardId;

  // Real Timer: 00:28 format (disabled in Tutorial Mode)
  const formattedSeconds = String(Math.max(0, board.turnSecondsLeft)).padStart(2, '0');
  const timerText = `00:${formattedSeconds}`;

  // Real Round: calculated from match turn progression
  const currentRound = Math.min(5, Math.max(1, Math.ceil(board.turnNumber / 2)));

  const isCardSelected = (cardId: string, zone: CardSelectionSource['zone'], doorIdx?: number) => {
    if (!board.selected) return false;
    if (board.selected.card.id !== cardId || board.selected.source.zone !== zone) return false;
    if (zone === 'door' && board.selected.source.zone === 'door') {
      return board.selected.source.doorIndex === doorIdx;
    }
    return true;
  };

  const handleSendChat = (phrase: string) => {
    soundFx.click(true, true);
    setActiveSpeech({ text: phrase, sender: 'player' });
    setChatOpen(false);
    setTimeout(() => {
      setActiveSpeech((current) => (current?.text === phrase ? null : current));
    }, 3200);
  };

  const toggleMic = () => {
    soundFx.click(true, true);
    setMicActive((prev) => !prev);
  };

  // Determine Primary Action Button Behavior
  const getPrimaryAction = () => {
    if (!isPlayerTurn) {
      return {
        label: 'انتظر دورك',
        disabled: true,
        action: () => {},
      };
    }

    if (isTutorial && tutorialTarget) {
      if (tutorialTarget.zone === 'end-turn') {
        return {
          label: 'إنهاء الدور',
          disabled: false,
          action: onEndTurn,
        };
      }
      if (tutorialTarget.zone === 'center') {
        return {
          label: 'ضع في المركز',
          disabled: false,
          action: () => onPlayToCenter(tutorialTarget.pileIndex),
        };
      }
      if (tutorialTarget.zone === 'door' && hasSelected) {
        return {
          label: `ضع في الباب ${tutorialTarget.doorIndex + 1}`,
          disabled: false,
          action: () => onMoveToDoor(tutorialTarget.doorIndex),
        };
      }
      return {
        label: 'اضغط الورقة المضيئة',
        disabled: true,
        action: () => {},
      };
    }

    if (hasSelected) {
      // Check if can play directly to any center pile
      const validCenterIdx = board.centerPiles.findIndex(
        (pile, idx) => canPlayCardToCenter(board.selected!.card, pile, idx).valid
      );
      if (validCenterIdx !== -1) {
        return {
          label: 'ضع في المركز',
          disabled: false,
          action: () => onPlayToCenter(validCenterIdx),
        };
      }

      // Check if selected is from hand and can be placed in a door
      if (board.selected!.source.zone === 'hand') {
        return {
          label: 'اختر باباً أو مركزاً',
          disabled: false,
          action: () => onMoveToDoor(0),
        };
      }
    }

    const endTurnCheck = canEndPlayerTurn(board);
    if (endTurnCheck.allowed || board.playerHand.length === 0) {
      return {
        label: 'إنهاء الدور',
        disabled: false,
        action: onEndTurn,
      };
    }

    if (board.playerHand.length === 0) {
      return {
        label: 'سحب ورقة',
        disabled: false,
        action: onDrawCard,
      };
    }

    return {
      label: 'ضع الورقة',
      disabled: !hasSelected,
      action: () => {
        if (!hasSelected && board.playerHand.length > 0) {
          onSelectCard(board.playerHand[0], { zone: 'hand' });
        }
      },
    };
  };

  const primaryAction = getPrimaryAction();

  // Gates configuration in RTL Arabic order: Door 5 (left) to Door 1 (right)
  const gatesConfig = [
    { doorIndex: 4, label: 'الباب 5', gateNum: 5, asset: TABLE_ASSETS.gate5, glowColor: 'rgba(234,179,8,0.6)' },
    { doorIndex: 3, label: 'الباب 4', gateNum: 4, asset: TABLE_ASSETS.gate4, glowColor: 'rgba(192,132,252,0.6)' },
    { doorIndex: 2, label: 'الباب 3', gateNum: 3, asset: TABLE_ASSETS.gate3, glowColor: 'rgba(52,211,153,0.6)' },
    { doorIndex: 1, label: 'الباب 2', gateNum: 2, asset: TABLE_ASSETS.gate2, glowColor: 'rgba(248,113,113,0.6)' },
    { doorIndex: 0, label: 'الباب 1', gateNum: 1, asset: TABLE_ASSETS.gate1, glowColor: 'rgba(96,165,250,0.6)' },
  ];

  return (
    <div
      ref={containerRef}
      className="flex-1 flex flex-col min-h-0 relative select-none overflow-hidden bg-[#030d0b] text-[#f7f3e9]"
      style={{ direction: 'rtl' }}
    >
      {/* ======================================================== */}
      {/* 1. AUTHENTIC FELT TEXTURE & DIRECTIONAL LIGHTING LAYERS   */}
      {/* ======================================================== */}

      {/* Layer A: Base Wood / Bezel Border & Clean Table Background */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center">
        <img
          src={TABLE_ASSETS.background}
          alt="طاولة خلّص بنكك"
          className="w-full h-full object-cover sm:object-contain object-center scale-[1.02]"
        />
      </div>

      {/* Layer B: Deep Micro-Weave Woolen Felt Grain Texture */}
      <div className="absolute inset-0 pointer-events-none z-[1] luxury-felt-texture opacity-65 mix-blend-overlay" />

      {/* Layer C: Warm Directional Overhead Chandelier Spotlight */}
      <div className="absolute inset-0 pointer-events-none z-[2] table-spotlight" />

      {/* Layer D: Outer Edge Table Vignette (Darkening towards perimeter rail) */}
      <div className="absolute inset-0 pointer-events-none z-[3] table-vignette" />

      {/* Layer E: Baize Center Table Hairline Inlay Markings */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 top-14 bottom-16 pointer-events-none z-[4] rounded-[52px] border border-amber-400/15 shadow-[inset_0_0_24px_rgba(212,162,67,0.06)]"
      />

      {/* Floating Chat Bubble */}
      {activeSpeech && (
        <div className="absolute top-24 right-8 z-50 max-w-[210px] animate-fade-scale">
          <div className="relative bg-[#051f18]/95 text-amber-200 border border-amber-400/80 rounded-2xl px-3.5 py-2 text-xs font-bold shadow-[0_8px_24px_rgba(0,0,0,0.7)] backdrop-blur-md">
            <span>{activeSpeech.text}</span>
            <div className="absolute -bottom-2 right-4 w-3.5 h-3.5 bg-[#051f18] border-r border-b border-amber-400/80 rotate-45" />
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. TOP HUD: CONTROL BUTTONS, ROUND BADGE, & TURN TIMER   */}
      {/* ======================================================== */}
      <header className="relative z-30 shrink-0 px-3 pt-2 pb-1 flex items-start justify-between">
        {/* Top Control Buttons (Menu, Chat, Mic) */}
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-1.5">
            {/* Menu Button */}
            <button
              type="button"
              onClick={() => {
                soundFx.click(true, true);
                setMenuOpen((v) => !v);
              }}
              aria-label="قائمة اللعب"
              className="w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-transform hover:brightness-110 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] cursor-pointer"
            >
              <img
                src={TABLE_ASSETS.menuButton}
                alt="قائمة"
                className="w-full h-full object-contain pointer-events-none"
              />
            </button>

            {/* Chat Button */}
            <button
              type="button"
              onClick={() => {
                soundFx.click(true, true);
                setChatOpen((v) => !v);
              }}
              aria-label="المحادثة والعبارات"
              className="w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-transform hover:brightness-110 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] cursor-pointer"
            >
              <img
                src={TABLE_ASSETS.chatButton}
                alt="محادثة"
                className="w-full h-full object-contain pointer-events-none"
              />
            </button>

            {/* Microphone Button */}
            <button
              type="button"
              onClick={toggleMic}
              aria-label="الميكروفون"
              className="w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-transform hover:brightness-110 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] relative cursor-pointer"
            >
              <img
                src={TABLE_ASSETS.micButton}
                alt="ميكروفون"
                className="w-full h-full object-contain pointer-events-none"
              />
              {!micActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-5 h-0.5 bg-red-500 rotate-45 rounded shadow" />
                </div>
              )}
            </button>
          </div>

          {/* Round / Tutorial Step Counter Badge */}
          <div className="mt-0.5">
            <div className="h-9 px-3 rounded-2xl bg-gradient-to-b from-[#082b26]/95 to-[#041613]/95 border border-amber-400/40 shadow-[0_4px_12px_rgba(0,0,0,0.6)] flex items-center gap-2 backdrop-blur-sm">
              <span className="text-[10px] font-bold text-amber-300/90 tracking-wide">
                {isTutorial ? 'خطوة' : 'الجولة'}
              </span>
              <span className="text-xs font-mono font-black text-white tracking-widest tabular-nums">
                {isTutorial
                  ? `${(board.tutorialStepIndex ?? 0) + 1} / ${TUTORIAL_STEPS.length}`
                  : `${currentRound} / 5`}
              </span>
            </div>
          </div>
        </div>

        {/* Turn Timer Gauge (or Untimed Badge in Tutorial Mode) */}
        <div className="flex flex-col items-center">
          <div className="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 shadow-[0_0_20px_rgba(212,162,67,0.45)] flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-gradient-to-b from-[#031c19] to-[#010c0a] flex flex-col items-center justify-center border border-amber-300/70 text-center shadow-inner">
              <span
                className={`text-[10px] font-extrabold leading-none tracking-wide ${
                  isPlayerTurn ? 'text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]' : 'text-amber-500/80'
                }`}
              >
                {isTutorial
                  ? isPlayerTurn
                    ? 'بدون وقت'
                    : 'دور سعود'
                  : isPlayerTurn
                  ? 'دورك'
                  : 'دور سعود'}
              </span>
              {isTutorial ? (
                <span className="text-base font-black mt-0.5 text-amber-200 leading-none">
                  ∞
                </span>
              ) : (
                <span
                  className={`text-[13px] font-mono font-black mt-0.5 tabular-nums tracking-wider ${
                    board.turnSecondsLeft <= 7
                      ? 'text-red-400 animate-pulse drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                      : 'text-white drop-shadow'
                  }`}
                >
                  {timerText}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Menu Dropdown Modal */}
      {menuOpen && (
        <div className="absolute top-16 right-3 left-3 z-50 rounded-2xl bg-[#06201b]/98 border border-amber-400/60 p-4 shadow-[0_16px_36px_rgba(0,0,0,0.85)] backdrop-blur-md animate-fade-scale">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 text-white font-bold text-sm">
            <span className="text-amber-300 font-display">خيارات طاولة اللعب</span>
            <span className="text-xs text-white/70 font-normal">{board.matchLabel}</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSortHand();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#092e26] border border-amber-400/30 text-xs font-bold text-amber-200 hover:border-amber-300 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>ترتيب أوراق اليد</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenRules();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#092e26] border border-amber-400/30 text-xs font-bold text-amber-200 hover:border-amber-300 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>دليل القوانين</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onResetBoard();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#092e26] border border-white/20 text-xs font-bold text-white hover:border-amber-400 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>{isTutorial ? 'إعادة التدريب' : 'توزيع جديد'}</span>
            </button>

            {!isTutorial && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSwitchToClassic();
                }}
                className="py-2.5 px-3 rounded-xl bg-[#092e26] border border-white/20 text-xs font-bold text-white hover:border-amber-400 flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <span>النمط الكلاسيكي</span>
              </button>
            )}
          </div>

          {!isTutorial && (
            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSimulateOutcome('player');
                }}
                className="py-2 px-2 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1 active:scale-95 transition-transform"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>معاينة الفوز</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSimulateOutcome('opponent');
                }}
                className="py-2 px-2 rounded-xl bg-red-950/70 border border-red-500/50 text-[11px] font-bold text-red-300 flex items-center justify-center gap-1 active:scale-95 transition-transform"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>معاينة الخسارة</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onRequestExit();
            }}
            className="w-full mt-3 py-2.5 rounded-xl bg-red-900/40 border border-red-500/50 text-xs font-bold text-red-300 flex items-center justify-center gap-1.5 hover:bg-red-900/60 active:scale-95 transition-transform"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج من المباراة</span>
          </button>
        </div>
      )}

      {/* Quick Chat Drawer Modal */}
      {chatOpen && (
        <div className="absolute top-16 right-3 left-3 z-50 rounded-2xl bg-[#06201b]/98 border border-amber-400/60 p-3 shadow-[0_16px_36px_rgba(0,0,0,0.85)] backdrop-blur-md animate-fade-scale">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 text-white font-bold text-xs">
            <span className="flex items-center gap-1 text-amber-300">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>عبارات الديوانية السريعة</span>
            </span>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="text-white/60 hover:text-white text-xs px-2 py-0.5 cursor-pointer"
            >
              إغلاق
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {QUICK_CHAT_PHRASES.map((phrase, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendChat(phrase)}
                className="p-2.5 rounded-xl bg-[#092e26] border border-amber-400/30 text-xs font-bold text-amber-200 hover:border-amber-400 text-right active:scale-95 transition-transform cursor-pointer"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MAIN CARD TABLE PLAYING STAGE (GROUNDED & BALANCED)   */}
      {/* ======================================================== */}
      <div className="flex-1 min-h-0 flex flex-col justify-between px-2 pt-0 pb-1 z-10 overflow-y-auto iphone-scroll">
        
        {/* SECTION A: TOP ARC OPPONENTS OR INTERACTIVE TUTORIAL COACH CARD */}
        {isTutorial ? (
          <section aria-label="مدرب القيم التعليمي" className="shrink-0 px-1 space-y-1.5">
            {/* Compact opponent & tutorial progress bar */}
            <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-xl bg-[#041914]/90 border border-amber-400/25 text-[10px]">
              <div className="flex items-center gap-1.5">
                <img
                  src={TABLE_ASSETS.player2AvatarCrown}
                  alt="سعود"
                  className="w-5 h-5 object-contain"
                />
                <span className="font-bold text-white">سعود</span>
                <span className="text-amber-300/90 tabular-nums">
                  ({board.opponentBankCount} في البنك)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 rounded-full bg-[#02100d] overflow-hidden border border-amber-400/20">
                  <div
                    className="h-full bg-gradient-to-l from-amber-300 to-amber-500 transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        (((board.tutorialStepIndex ?? 0) + 1) / TUTORIAL_STEPS.length) * 100
                      )}%`,
                    }}
                  />
                </div>
                <span className="font-mono font-bold text-amber-200 tabular-nums">
                  {(board.tutorialStepIndex ?? 0) + 1}/{TUTORIAL_STEPS.length}
                </span>
              </div>
            </div>

            {/* What & Why Coach Card */}
            <div className="rounded-2xl bg-[#051e18]/96 border border-amber-400/60 px-3 py-2 shadow-[0_8px_22px_rgba(0,0,0,0.7)] space-y-1 text-right">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-amber-300 font-display font-bold text-xs">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isPlayerTurn
                      ? tutorialStep?.title ?? 'أحسنت!'
                      : 'دور الخصم الآن...'}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-300/90 shrink-0">
                  قيم تجريبي · بدون وقت
                </span>
              </div>

              {isPlayerTurn && tutorialStep ? (
                <div className="space-y-0.5 text-[11px] leading-snug">
                  <p className="font-bold text-[#FEF08A]">
                    <span className="text-amber-300/90">شنو تختار: </span>
                    {tutorialStep.whatToChoose}
                  </p>
                  <p className="text-[#D5E3DE]">
                    <span className="font-bold text-emerald-300">ليش؟ </span>
                    {tutorialStep.whyChooseIt}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] leading-snug text-[#D5E3DE]">
                  ينفذ سعود حركته الآن بوضع (10♣) في الوسط، ثم يعود الدور إليك وتُسحب أوراق لتعود يدك إلى 5 أوراق.
                </p>
              )}
            </div>
          </section>
        ) : (
          <section aria-label="مقاعد الخصوم" className="shrink-0 flex items-start justify-center gap-5 sm:gap-7 pt-0.5">
            {/* Opponent 1: Fahad (Left) */}
            <div className="flex flex-col items-center">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full p-0.5 bg-gradient-to-b from-cyan-400 to-[#043439] shadow-[0_6px_14px_rgba(0,0,0,0.6)] flex items-center justify-center">
                <img
                  src={TABLE_ASSETS.player1Avatar}
                  alt="فهد"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="mt-1 h-7 px-2.5 rounded-full bg-[#051f18]/95 border border-cyan-400/40 flex flex-col items-center justify-center shadow-md">
                <span className="text-[10px] font-bold text-white leading-tight">فهد</span>
                <span className="text-[8px] font-extrabold text-amber-300 leading-none tabular-nums">5 أوراق</span>
              </div>
            </div>

            {/* Opponent 2: Saud (Center Crowned Leader / Active Opponent) */}
            <div className="flex flex-col items-center -mt-2">
              <div
                className={`relative rounded-full p-0.5 transition-all duration-300 ${
                  !isPlayerTurn
                    ? 'ring-4 ring-amber-400 shadow-[0_0_28px_rgba(245,158,11,0.7)] scale-105'
                    : 'shadow-[0_8px_20px_rgba(0,0,0,0.7)]'
                }`}
              >
                <img
                  src={TABLE_ASSETS.player2AvatarCrown}
                  alt="سعود"
                  className="w-16 h-16 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]"
                />
              </div>
              <div className="mt-0.5 h-8 px-3.5 rounded-full bg-[#051f18]/98 border-2 border-amber-400/90 flex flex-col items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                <span className="text-[11px] font-black text-white leading-tight">سعود</span>
                <span className="text-[9px] font-extrabold text-amber-300 leading-none tabular-nums">
                  {board.opponentHandCount} أوراق
                </span>
              </div>
            </div>

            {/* Opponent 3: Khaled (Right) */}
            <div className="flex flex-col items-center">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full p-0.5 bg-gradient-to-b from-cyan-400 to-[#043439] shadow-[0_6px_14px_rgba(0,0,0,0.6)] flex items-center justify-center">
                <img
                  src={TABLE_ASSETS.player3Avatar}
                  alt="خالد"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="mt-1 h-7 px-2.5 rounded-full bg-[#051f18]/95 border border-cyan-400/40 flex flex-col items-center justify-center shadow-md">
                <span className="text-[10px] font-bold text-white leading-tight">خالد</span>
                <span className="text-[8px] font-extrabold text-amber-300 leading-none tabular-nums">5 أوراق</span>
              </div>
            </div>
          </section>
        )}

        {/* SECTION B: CENTRAL PLAYING ARENA ("الأكوام المركزية") WITH CASINO GOLD FOIL BAIZE MARKINGS */}
        <section aria-label="الأكوام المركزية" className="shrink-0 flex flex-col items-center my-0.5">
          <div className="relative flex flex-col items-center">
            {/* Elegant Baize Gold Ribbon Header */}
            <div className="h-6 px-4 rounded-full bg-gradient-to-b from-[#0b382d] to-[#041a15] border border-amber-400/60 shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex items-center justify-center mb-1">
              <span className="text-[10px] font-black text-amber-200 tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                الأكوام المركزية
              </span>
            </div>

            {/* Central Piles Display (Balanced 4 Playable Baize Wells) */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 p-2 rounded-2xl bg-[#041814]/75 border border-amber-400/35 backdrop-blur-sm shadow-[0_10px_26px_rgba(0,0,0,0.65),inset_0_1px_2px_rgba(255,255,255,0.06)]">
              {board.centerPiles.map((pile, idx) => {
                const topCard = pile[pile.length - 1] ?? null;
                const isDescending = idx >= 2;
                const tutorialCenterHighlight = isTargetCenter(idx);
                const isValidTarget =
                  !isTutorial &&
                  hasSelected &&
                  isPlayerTurn &&
                  canPlayCardToCenter(board.selected!.card, pile, idx).valid;

                return (
                  <div key={idx} className="flex flex-col items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isPlayerTurn) return;
                        if (isTutorial || hasSelected) {
                          onPlayToCenter(idx);
                        }
                      }}
                      disabled={!isPlayerTurn || (!isTutorial && !hasSelected)}
                      className={`relative w-12 h-16 sm:w-14 sm:h-20 rounded-xl transition-all duration-150 flex items-center justify-center overflow-hidden ${
                        tutorialCenterHighlight || isValidTarget
                          ? 'ring-4 ring-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.95)] scale-105 animate-pulse cursor-pointer'
                          : 'border border-amber-400/35 bg-[#07241d] shadow-[0_6px_14px_rgba(0,0,0,0.5)]'
                      }`}
                    >
                      {topCard ? (
                        <div className="w-full h-full flex flex-col justify-between p-1 bg-[#fdfbf7] select-none text-right shadow-inner">
                          <div
                            className={`flex items-center justify-between text-[11px] font-black font-display leading-none ${
                              topCard.suit === 'hearts' || topCard.suit === 'diamonds'
                                ? 'text-[#c8322b]'
                                : 'text-[#151d1a]'
                            }`}
                          >
                            <span>{topCard.rank}</span>
                            <span className="text-[9px]">
                              {topCard.suit === 'hearts'
                                ? '♥'
                                : topCard.suit === 'diamonds'
                                ? '♦'
                                : topCard.suit === 'spades'
                                ? '♠'
                                : '♣'}
                            </span>
                          </div>

                          <div
                            className={`text-center text-lg leading-none ${
                              topCard.suit === 'hearts' || topCard.suit === 'diamonds'
                                ? 'text-[#c8322b]'
                                : 'text-[#151d1a]'
                            }`}
                          >
                            {topCard.suit === 'hearts'
                              ? '♥'
                              : topCard.suit === 'diamonds'
                              ? '♦'
                              : topCard.suit === 'spades'
                              ? '♠'
                              : '♣'}
                          </div>

                          <div
                            className={`flex items-center justify-between text-[11px] font-black font-display leading-none rotate-180 ${
                              topCard.suit === 'hearts' || topCard.suit === 'diamonds'
                                ? 'text-[#c8322b]'
                                : 'text-[#151d1a]'
                            }`}
                          >
                            <span>{topCard.rank}</span>
                            <span className="text-[9px]">
                              {topCard.suit === 'hearts'
                                ? '♥'
                                : topCard.suit === 'diamonds'
                                ? '♦'
                                : topCard.suit === 'spades'
                                ? '♠'
                                : '♣'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-amber-200/50 text-[10px] font-bold">
                          <span className="text-sm font-black text-amber-300/80">{isDescending ? 'K' : 'A'}</span>
                          <span className="text-[8px] text-amber-300/60">{isDescending ? 'تنازلي' : 'تصاعدي'}</span>
                        </div>
                      )}

                      {/* Stack Count Badge */}
                      {pile.length > 1 && (
                        <span className="absolute top-0.5 left-0.5 px-1 rounded bg-[#02110e]/95 text-[8px] font-mono font-bold text-amber-300 shadow">
                          {pile.length}
                        </span>
                      )}
                    </button>
                    <span className="text-[8px] font-extrabold text-amber-200/85 tabular-nums drop-shadow">
                      {isDescending ? 'تنازلي K↓' : 'تصاعدي A↑'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION C: THE FIVE GATES ("الأبواب الخمسة: 5، 4، 3، 2، 1") GROUNDED ON BAIZE */}
        <section aria-label="الأبواب الخمسة" className="shrink-0 flex items-center justify-center my-0.5">
          <div className="w-full max-w-[380px] grid grid-cols-5 gap-1.5 sm:gap-2 justify-items-center">
            {gatesConfig.map(({ doorIndex, label, gateNum, asset, glowColor }) => {
              const doorCards = board.playerDoors[doorIndex] ?? [];
              const topDoorCard = doorCards[doorCards.length - 1] ?? null;
              const isSelectedHere = topDoorCard
                ? isCardSelected(topDoorCard.id, 'door', doorIndex)
                : false;
              const tutorialDoorHighlight = isTargetDoor(doorIndex);
              const canDropHere =
                !isTutorial &&
                hasSelected &&
                isPlayerTurn &&
                !isSelectedHere &&
                canMoveCardToDoor(board.selected!.card, board.selected!.source, doorCards, doorIndex).valid;

              return (
                <div key={doorIndex} className="flex flex-col items-center w-full">
                  {/* Gate Door Arch Frame with Authentic Shadow Grounding */}
                  <div
                    onClick={() => {
                      if (!isPlayerTurn) return;
                      if (hasSelected && !isSelectedHere) {
                        onMoveToDoor(doorIndex);
                      } else if (topDoorCard) {
                        onSelectCard(topDoorCard, { zone: 'door', doorIndex });
                      } else if (isTutorial) {
                        onMoveToDoor(doorIndex);
                      }
                    }}
                    className={`relative w-full aspect-[98/140] max-w-[68px] sm:max-w-[72px] rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-center group ${
                      tutorialDoorHighlight
                        ? 'ring-4 ring-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.95)] scale-105 animate-pulse'
                        : canDropHere
                        ? 'ring-2 ring-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.85)] scale-105'
                        : isSelectedHere
                        ? 'ring-2 ring-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.85)] scale-105'
                        : 'drop-shadow-[0_10px_16px_rgba(0,0,0,0.65)] hover:scale-[1.02]'
                    }`}
                  >
                    {/* Architectural Arched Gate Frame */}
                    <img
                      src={asset}
                      alt={label}
                      className="w-full h-full object-contain pointer-events-none"
                    />

                    {/* Real Card Rendered Inside the Doorway Aperture */}
                    {topDoorCard && (
                      <div className="absolute inset-x-2.5 top-[38%] bottom-2.5 rounded-lg overflow-hidden shadow-inner flex items-center justify-center">
                        <div
                          className={`w-full h-full rounded bg-[#fdfbf7] flex flex-col justify-between p-1 select-none text-right ${
                            isSelectedHere ? 'ring-2 ring-amber-400' : 'border border-amber-400/30'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between text-[10px] font-black leading-none ${
                              topDoorCard.suit === 'hearts' || topDoorCard.suit === 'diamonds'
                                ? 'text-[#c8322b]'
                                : 'text-[#151d1a]'
                            }`}
                          >
                            <span>{topDoorCard.rank}</span>
                            <span className="text-[8px]">
                              {topDoorCard.suit === 'hearts'
                                ? '♥'
                                : topDoorCard.suit === 'diamonds'
                                ? '♦'
                                : topDoorCard.suit === 'spades'
                                ? '♠'
                                : '♣'}
                            </span>
                          </div>

                          <div
                            className={`text-center text-sm leading-none ${
                              topDoorCard.suit === 'hearts' || topDoorCard.suit === 'diamonds'
                                ? 'text-[#c8322b]'
                                : 'text-[#151d1a]'
                            }`}
                          >
                            {topDoorCard.suit === 'hearts'
                              ? '♥'
                              : topDoorCard.suit === 'diamonds'
                              ? '♦'
                              : topDoorCard.suit === 'spades'
                              ? '♠'
                              : '♣'}
                          </div>

                          <div
                            className={`flex items-center justify-between text-[10px] font-black leading-none rotate-180 ${
                              topDoorCard.suit === 'hearts' || topDoorCard.suit === 'diamonds'
                                ? 'text-[#c8322b]'
                                : 'text-[#151d1a]'
                            }`}
                          >
                            <span>{topDoorCard.rank}</span>
                            <span className="text-[8px]">
                              {topDoorCard.suit === 'hearts'
                                ? '♥'
                                : topDoorCard.suit === 'diamonds'
                                ? '♦'
                                : topDoorCard.suit === 'spades'
                                ? '♠'
                                : '♣'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Stack count badge if more than 1 card */}
                    {doorCards.length > 1 && (
                      <span className="absolute top-1 left-1 px-1 rounded-md bg-[#02120e] border border-amber-300/70 text-[8px] font-mono font-bold text-amber-300 shadow">
                        ×{doorCards.length}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION D: LOWER MID-TABLE: DRAW DECK (LEFT) & BANK PODIUM (CENTER/RIGHT) */}
        <section aria-label="السحب والبنك" className="shrink-0 flex items-center justify-center gap-6 sm:gap-10 my-0.5">
          {/* Draw Deck (كومة السحب اللانهائية) */}
          <button
            type="button"
            onClick={isPlayerTurn ? onDrawCard : undefined}
            disabled={!isPlayerTurn}
            aria-label="سحب ورقة من الكومة"
            className="flex flex-col items-center group active:scale-95 transition-transform cursor-pointer disabled:opacity-70"
          >
            <div className="relative w-16 sm:w-18 aspect-[98/67] rounded-xl overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.65)] group-hover:brightness-110">
              <img
                src={TABLE_ASSETS.drawDeck}
                alt="كومة السحب"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>
            <div className="mt-1 h-6 px-3 rounded-full bg-[#051f18]/95 border border-cyan-400/50 flex items-center justify-center gap-1 shadow-md">
              <span className="text-[10px] font-bold text-white">كومة السحب</span>
              <span className="text-[11px] font-extrabold text-cyan-300 font-mono">∞</span>
            </div>
          </button>

          {/* Bank Platform with Coins (منصة البنك) */}
          <div
            onClick={() => {
              if (isPlayerTurn && topBankCard) {
                onSelectCard(topBankCard, { zone: 'bank' });
              }
            }}
            className="flex flex-col items-center cursor-pointer group active:scale-95 transition-transform"
          >
            <div className="relative w-28 sm:w-32 aspect-[195/92] flex items-center justify-center">
              <img
                src={TABLE_ASSETS.bankPlatform}
                alt="منصة البنك"
                className={`w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.7)] ${
                  isTargetBank ? 'brightness-110' : ''
                }`}
              />
              {/* Top face-up Bank card rendered clearly on the podium */}
              {topBankCard && (
                <div
                  className={`absolute top-0.5 inset-x-0 mx-auto w-10 h-14 rounded-lg bg-[#fdfbf7] shadow-xl flex flex-col justify-between p-1 select-none text-right transition-all duration-150 ${
                    isCardSelected(topBankCard.id, 'bank')
                      ? 'ring-4 ring-amber-400 -translate-y-1.5 scale-105 shadow-[0_0_22px_rgba(251,191,36,0.95)]'
                      : isTargetBank
                      ? 'ring-4 ring-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.95)] animate-pulse'
                      : 'border border-amber-400/50'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between text-[10px] font-black leading-none ${
                      topBankCard.suit === 'hearts' || topBankCard.suit === 'diamonds'
                        ? 'text-[#c8322b]'
                        : 'text-[#151d1a]'
                    }`}
                  >
                    <span>{topBankCard.rank}</span>
                    <span className="text-[8px]">
                      {topBankCard.suit === 'hearts'
                        ? '♥'
                        : topBankCard.suit === 'diamonds'
                        ? '♦'
                        : topBankCard.suit === 'spades'
                        ? '♠'
                        : '♣'}
                    </span>
                  </div>
                  <div
                    className={`text-center text-sm leading-none ${
                      topBankCard.suit === 'hearts' || topBankCard.suit === 'diamonds'
                        ? 'text-[#c8322b]'
                        : 'text-[#151d1a]'
                    }`}
                  >
                    {topBankCard.suit === 'hearts'
                      ? '♥'
                      : topBankCard.suit === 'diamonds'
                      ? '♦'
                      : topBankCard.suit === 'spades'
                      ? '♠'
                      : '♣'}
                  </div>
                  <div
                    className={`flex items-center justify-between text-[10px] font-black leading-none rotate-180 ${
                      topBankCard.suit === 'hearts' || topBankCard.suit === 'diamonds'
                        ? 'text-[#c8322b]'
                        : 'text-[#151d1a]'
                    }`}
                  >
                    <span>{topBankCard.rank}</span>
                    <span className="text-[8px]">
                      {topBankCard.suit === 'hearts'
                        ? '♥'
                        : topBankCard.suit === 'diamonds'
                        ? '♦'
                        : topBankCard.suit === 'spades'
                        ? '♠'
                        : '♣'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bank Amount Label Badge */}
            <div
              className={`-mt-3.5 relative z-10 h-7 px-4 rounded-full bg-gradient-to-b from-[#062822] to-[#021310] shadow-[0_4px_12px_rgba(0,0,0,0.6)] flex items-center justify-center gap-2 ${
                isTargetBank
                  ? 'border-2 border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.75)]'
                  : 'border border-amber-400/80'
              }`}
            >
              <span className="text-[11px] font-black text-white">البنك</span>
              <div className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-200 text-[#021310] flex items-center justify-center text-[9px] font-black">
                  ★
                </span>
                <span className="text-xs font-black text-amber-300 font-mono tabular-nums">
                  {board.playerBank.length}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION E: BOTTOM ROW: PLAYER PROFILE, FANNED HAND CARDS, & GOLDEN ACTION BUTTON */}
        <section aria-label="يدك وأزرار اللعب" className="shrink-0 flex items-end justify-between gap-1 sm:gap-2 pt-0.5 pb-1">
          {/* Bottom Left: Player Profile Avatar & Name */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full p-0.5 bg-gradient-to-b from-cyan-400 to-[#043439] shadow-[0_6px_16px_rgba(0,0,0,0.65)] flex items-center justify-center">
              <img
                src={playerAvatar || TABLE_ASSETS.bottomPlayerProfile}
                alt={playerName}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="mt-1 h-8 px-2.5 rounded-full bg-[#051f18]/98 border border-cyan-400/60 flex flex-col items-center justify-center shadow-lg max-w-[76px]">
              <span className="text-[10px] font-black text-white truncate max-w-full leading-tight">
                {playerName}
              </span>
              <span className="text-[8px] font-extrabold text-amber-300 leading-none tabular-nums">
                {board.playerHand.length} أوراق
              </span>
            </div>
          </div>

          {/* Bottom Center: Physically Fanned Out Hand Cards with Realistic Tilt & Lighting */}
          <div className="flex-1 flex items-end justify-center min-h-[96px] sm:min-h-[108px] px-1 overflow-visible relative">
            {board.playerHand.length === 0 ? (
              <button
                type="button"
                onClick={onDrawCard}
                disabled={!isPlayerTurn}
                className="h-12 px-4 rounded-2xl bg-[#092e26]/90 border border-dashed border-amber-400 text-xs font-bold text-amber-200 shadow-lg animate-pulse cursor-pointer"
              >
                يدك فارغة — اضغط لسحب ورقة
              </button>
            ) : (
              <div className="relative flex items-end justify-center w-full max-w-[240px] sm:max-w-[270px] h-[96px] sm:h-[108px]">
                {board.playerHand.map((card, idx) => {
                  const total = board.playerHand.length;
                  const mid = (total - 1) / 2;
                  const offset = idx - mid;
                  // Natural ergonomic fan angle and subtle vertical curve
                  const rotateDeg = total > 1 ? offset * (16 / Math.max(1, mid)) : 0;
                  const translateY = Math.abs(offset) * 3;
                  const isSelected = isCardSelected(card.id, 'hand');
                  const tutorialHandHighlight = isTargetHandCard(card.id);

                  return (
                    <div
                      key={card.id}
                      onClick={() => {
                        if (isPlayerTurn) {
                          onSelectCard(card, { zone: 'hand' });
                        }
                      }}
                      style={{
                        transform: isSelected
                          ? `translateY(-24px) scale(1.08) rotate(0deg)`
                          : tutorialHandHighlight
                          ? `translateY(${translateY - 12}px) rotate(${rotateDeg}deg) scale(1.05)`
                          : `translateY(${translateY}px) rotate(${rotateDeg}deg)`,
                        zIndex: isSelected ? 40 : tutorialHandHighlight ? 35 : idx + 1,
                        marginLeft: idx === 0 ? 0 : '-18px',
                      }}
                      className={`relative w-12 h-18 sm:w-14 sm:h-20 rounded-xl cursor-pointer select-none transition-all duration-200 shadow-[0_8px_18px_rgba(0,0,0,0.65)] flex flex-col justify-between p-1 bg-[#fdfbf7] ${
                        isSelected
                          ? 'ring-4 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.95)]'
                          : tutorialHandHighlight
                          ? 'ring-4 ring-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.95)] animate-pulse'
                          : 'border border-amber-400/40 hover:-translate-y-2'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between text-[11px] font-black font-display leading-none ${
                          card.suit === 'hearts' || card.suit === 'diamonds'
                            ? 'text-[#c8322b]'
                            : 'text-[#151d1a]'
                        }`}
                      >
                        <span>{card.rank}</span>
                        <span className="text-[9px]">
                          {card.suit === 'hearts'
                            ? '♥'
                            : card.suit === 'diamonds'
                            ? '♦'
                            : card.suit === 'spades'
                            ? '♠'
                            : '♣'}
                        </span>
                      </div>

                      <div
                        className={`text-center text-lg leading-none ${
                          card.suit === 'hearts' || card.suit === 'diamonds'
                            ? 'text-[#c8322b]'
                            : 'text-[#151d1a]'
                        }`}
                      >
                        {card.suit === 'hearts'
                          ? '♥'
                          : card.suit === 'diamonds'
                          ? '♦'
                          : card.suit === 'spades'
                          ? '♠'
                          : '♣'}
                      </div>

                      <div
                        className={`flex items-center justify-between text-[11px] font-black font-display leading-none rotate-180 ${
                          card.suit === 'hearts' || card.suit === 'diamonds'
                            ? 'text-[#c8322b]'
                            : 'text-[#151d1a]'
                        }`}
                      >
                        <span>{card.rank}</span>
                        <span className="text-[9px]">
                          {card.suit === 'hearts'
                            ? '♥'
                            : card.suit === 'diamonds'
                            ? '♦'
                            : card.suit === 'spades'
                            ? '♠'
                            : '♣'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Right: Golden Action Button */}
          <div className="shrink-0 flex flex-col items-center">
            <button
              type="button"
              onClick={() => {
                soundFx.click(true, true);
                primaryAction.action();
              }}
              disabled={primaryAction.disabled}
              className={`h-12 px-4 rounded-full font-black text-xs sm:text-sm shadow-[0_6px_20px_rgba(0,0,0,0.65)] flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                primaryAction.disabled
                  ? 'bg-amber-950/40 text-amber-200/40 border border-amber-800/30 cursor-not-allowed'
                  : isTargetEndTurn
                  ? 'bg-gradient-to-b from-[#fad961] via-[#f76b1c] to-[#e68a00] text-black ring-4 ring-amber-200 shadow-[0_0_28px_rgba(251,191,36,0.95)] animate-pulse cursor-pointer'
                  : 'bg-gradient-to-b from-[#fad961] via-[#f76b1c] to-[#e68a00] text-black border-2 border-amber-200 hover:brightness-110 shadow-[0_0_20px_rgba(247,107,28,0.55)] cursor-pointer'
              }`}
            >
              <span>{primaryAction.label}</span>
              <span className="text-base">🎴</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
