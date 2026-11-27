import React, { useState } from 'react';
import { X, CheckCircle2, Sparkles, Trophy, Users } from 'lucide-react';
import { ScreenId, UserProfile } from '../types/prototype';
import { HOME_SCREEN_ASSETS } from '../theme/designTokens';
import { AssetImage } from '../components/ui/AssetImage';
import { BottomTabBar } from '../components/ui/BottomTabBar';

interface HomeScreenProps {
  profile: UserProfile;
  onNavigate: (screen: ScreenId) => void;
  onQuickStartAi: () => void;
  onOpenRules: () => void;
  onClaimMissionReward?: (rewardCoins: number, rewardXp: number) => void;
  onClearNotifications?: () => void;
  onSwitchAccount?: (accountName: string, isGuest: boolean) => void;
}

type HomeOverlay = null | 'notifications' | 'missions' | 'shop' | 'ranking';

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  onNavigate,
  onQuickStartAi,
  onOpenRules,
  onClaimMissionReward,
  onClearNotifications,
  onSwitchAccount,
}) => {
  const [overlay, setOverlay] = useState<HomeOverlay>(null);
  const [claimedMissions, setClaimedMissions] = useState<string[]>([]);

  // Real Dynamic Player Data
  const playerName = profile.name;
  const playerLevel = profile.level;
  const playerCoins = profile.coins;
  const playerGems = 320 + (profile.level * 10);
  const unreadCount = profile.notificationsCount;
  const xpProgress = Math.min(
    100,
    Math.max(0, Math.round((profile.xp / Math.max(1, profile.maxXp)) * 100))
  );

  const dailyMissions = [
    { id: 'm1', title: 'فُز في جولة ضد الكمبيوتر', reward: 500, xp: 250, progress: '1/1' },
    { id: 'm2', title: 'رتّب 5 أوراق في الأبواب', reward: 350, xp: 150, progress: '5/5' },
    { id: 'm3', title: 'أكمل كومة مركزية حتى الملك (K)', reward: 800, xp: 400, progress: '0/1' },
  ];

  const handleClaimMission = (id: string, rewardCoins: number, rewardXp: number) => {
    if (claimedMissions.includes(id)) return;
    setClaimedMissions((prev) => [...prev, id]);
    if (onClaimMissionReward) {
      onClaimMissionReward(rewardCoins, rewardXp);
    }
  };

  const handleOpenNotifications = () => {
    if (onClearNotifications) {
      onClearNotifications();
    }
    setOverlay('notifications');
  };

  return (
    <div
      style={{
        backgroundImage: `url('${HOME_SCREEN_ASSETS.background}')`,
        direction: 'ltr',
      }}
      className="flex-1 flex flex-col min-h-0 relative bg-[#021924] bg-cover bg-center bg-no-repeat select-none overflow-hidden"
    >
      {/* Main Container matching reference layout exactly */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto iphone-scroll px-3.5 pt-2.5 pb-2 flex flex-col justify-between">
        
        {/* TOP ROW: Coins (left), Diamonds (center/right), Notifications Bell (far right) */}
        <header className="shrink-0 flex items-center justify-between gap-2">
          {/* Coin Balance Badge Asset + Text Overlay */}
          <div
            onClick={() => setOverlay('shop')}
            className="relative w-[136px] h-[40px] cursor-pointer active:scale-95 transition-transform"
          >
            <img
              src={HOME_SCREEN_ASSETS.coinBalance}
              alt="رصيد العملات"
              className="w-full h-full object-contain pointer-events-none drop-shadow-md"
            />
            <div className="absolute inset-0 flex items-center justify-center pl-7 pr-3">
              <span className="font-mono text-xs font-black text-white tabular-nums tracking-tight drop-shadow">
                {playerCoins.toLocaleString('en-US')}
              </span>
            </div>
          </div>

          {/* Diamond Balance Badge Asset + Text Overlay */}
          <div
            onClick={() => setOverlay('shop')}
            className="relative w-[124px] h-[40px] cursor-pointer active:scale-95 transition-transform"
          >
            <img
              src={HOME_SCREEN_ASSETS.diamondBalance}
              alt="رصيد الألماس"
              className="w-full h-full object-contain pointer-events-none drop-shadow-md"
            />
            <div className="absolute inset-0 flex items-center justify-center pl-7 pr-3">
              <span className="font-mono text-xs font-black text-white tabular-nums tracking-tight drop-shadow">
                {playerGems}
              </span>
            </div>
          </div>

          {/* Notifications Bell Asset + Red Unread Badge */}
          <div
            onClick={handleOpenNotifications}
            className="relative w-11 h-11 cursor-pointer active:scale-95 transition-transform"
          >
            <img
              src={HOME_SCREEN_ASSETS.notificationsBell}
              alt="الإشعارات"
              className="w-full h-full object-contain pointer-events-none drop-shadow-md"
            />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 min-w-[20px] h-5 px-1 rounded-full bg-red-600 border border-white text-white text-[11px] font-mono font-black flex items-center justify-center shadow">
                {unreadCount}
              </span>
            )}
          </div>
        </header>

        {/* TOP LEFT: Player Avatar & Level Progress Bar Asset */}
        <section className="shrink-0 flex items-center gap-2.5 mt-1.5">
          {/* Circular Avatar (Enlarged to match reference) */}
          <div
            onClick={() => onNavigate('profile')}
            className="relative w-[72px] h-[72px] rounded-full p-0.5 bg-gradient-to-b from-cyan-400 to-blue-600 shadow-xl cursor-pointer active:scale-95 transition-transform shrink-0"
          >
            <AssetImage
              src={profile.avatar || HOME_SCREEN_ASSETS.playerAvatar}
              alt={playerName}
              className="w-full h-full rounded-full object-cover"
              fallbackLabel={playerName}
            />
          </div>

          {/* Player Name, Level & Progress Bar Container Asset */}
          <div
            dir="rtl"
            className="relative flex-1 max-w-[230px] h-[66px] flex flex-col justify-center px-3.5 py-1 bg-gradient-to-b from-[#042838] to-[#01141D] border border-[#38BDF8]/60 rounded-2xl shadow-lg"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[15px] font-black text-white truncate">
                {playerName}
              </span>
              <span className="font-display text-xs font-extrabold text-amber-300">
                المستوى {playerLevel}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-white tabular-nums">
                {playerLevel}
              </span>
              <div className="flex-1 relative h-3 rounded-full bg-[#010D12] border border-amber-400/40 overflow-hidden">
                <div
                  style={{ width: `${xpProgress}%` }}
                  className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 rounded-full shadow"
                />
              </div>
            </div>
          </div>
        </section>

        {/* CENTER: Game Logo (Enlarged and proportioned to match reference) */}
        <section className="shrink-0 flex justify-center my-2">
          <div className="w-68 sm:w-76 max-w-[310px] drop-shadow-[0_16px_32px_rgba(0,0,0,0.85)]">
            <img
              src={HOME_SCREEN_ASSETS.gameLogo}
              alt="خلّص بنكك"
              className="w-full h-auto object-contain pointer-events-none"
            />
          </div>
        </section>

        {/* INTERACTIVE BUTTONS SECTION (Matching reference proportions & exact assets) */}
        <section className="shrink-0 space-y-2 pb-1">
          {/* 1. Play Now Button */}
          <div
            onClick={onQuickStartAi}
            className="relative w-full h-[64px] cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
          >
            <img
              src={HOME_SCREEN_ASSETS.playNowButton}
              alt="اللعب الآن"
              className="w-full h-full object-contain pointer-events-none"
            />
          </div>

          {/* 2. Two Buttons Row: Game Modes & Play With Friend */}
          <div className="grid grid-cols-2 gap-2.5">
            <div
              onClick={() => onNavigate('mode-select')}
              className="relative w-full h-[58px] cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)]"
            >
              <img
                src={HOME_SCREEN_ASSETS.gameModesButton}
                alt="أوضاع اللعب"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>

            <div
              onClick={() => onNavigate('multiplayer-hub')}
              className="relative w-full h-[58px] cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)]"
            >
              <img
                src={HOME_SCREEN_ASSETS.playWithFriendButton}
                alt="لعب مع صديق"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>
          </div>

          {/* 3. Three Buttons Row: Store, Missions, Leaderboard */}
          <div className="grid grid-cols-3 gap-2">
            <div
              onClick={() => setOverlay('shop')}
              className="relative w-full h-[54px] cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
            >
              <img
                src={HOME_SCREEN_ASSETS.storeButton}
                alt="المتجر"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>

            <div
              onClick={() => setOverlay('missions')}
              className="relative w-full h-[54px] cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
            >
              <img
                src={HOME_SCREEN_ASSETS.missionsButton}
                alt="المهام"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>

            <div
              onClick={() => setOverlay('ranking')}
              className="relative w-full h-[54px] cursor-pointer active:scale-[0.98] transition-transform drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
            >
              <img
                src={HOME_SCREEN_ASSETS.leaderboardButton}
                alt="الترتيب"
                className="w-full h-full object-contain pointer-events-none"
              />
            </div>
          </div>
        </section>
      </div>

      <BottomTabBar
        currentScreen="home"
        onNavigate={onNavigate}
        onOpenNotifications={() => setOverlay('notifications')}
      />

      {/* Interactive Sheets Overlay */}
      {overlay && (
        <div
          className="absolute inset-0 z-40 flex items-end bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setOverlay(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[78%] rounded-t-3xl bg-[#072530] border-t border-[#22D3EE]/40 p-5 space-y-4 shadow-2xl animate-sheet-up overflow-y-auto iphone-scroll text-right"
            style={{ direction: 'rtl' }}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h2 className="font-display text-base font-extrabold text-white">
                {overlay === 'missions'
                  ? 'المهام اليومية'
                  : overlay === 'shop'
                  ? 'المتجر'
                  : overlay === 'ranking'
                  ? 'ترتيب اللاعبين والحسابات'
                  : 'الإشعارات'}
              </h2>
              <button
                type="button"
                onClick={() => setOverlay(null)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#CBD5E1] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {overlay === 'missions' && (
              <div className="space-y-2.5">
                {dailyMissions.map((m) => {
                  const claimed = claimedMissions.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-[#041820] border border-white/10 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white">{m.title}</p>
                        <p className="text-[11px] text-[#FACC15] font-mono mt-0.5 tabular-nums">
                          +{m.reward} ★ · +{m.xp} XP · التقدم {m.progress}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={claimed}
                        onClick={() => handleClaimMission(m.id, m.reward, m.xp)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#FACC15] text-[#061814] text-xs font-extrabold disabled:bg-[#10B981]/20 disabled:text-[#34D399]"
                      >
                        {claimed ? 'تم الاستلام' : 'استلام'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {overlay === 'shop' && (
              <div className="space-y-2.5">
                {[
                  { name: 'طقم أوراق الديوانية الذهبي', price: '4,500 ★' },
                  { name: 'خلفية طاولة أبراج الكويت', price: '8,000 ★' },
                  { name: 'حزمة 10,000 عملة تجريبية', price: 'عرض الموسم' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#041820] border border-white/10 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#FACC15] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-white">{item.name}</p>
                        <p className="text-[11px] text-[#38BDF8]">{item.price}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOverlay(null)}
                      className="min-h-[36px] px-3 rounded-xl bg-[#0B3948] border border-[#22D3EE]/40 text-xs font-bold text-white"
                    >
                      معاينة
                    </button>
                  </div>
                ))}
              </div>
            )}

            {overlay === 'ranking' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  {[
                    { rank: 1, name: 'فيصل العتيبي', pts: '31,200', lvl: 16 },
                    { rank: 2, name: playerName, pts: playerCoins.toLocaleString('en-US'), lvl: playerLevel },
                    { rank: 3, name: 'سلطان المري', pts: '14,850', lvl: 7 },
                  ].map((row) => (
                    <div
                      key={row.rank}
                      className="rounded-2xl bg-[#041820] border border-white/10 p-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <Trophy className="w-4 h-4 text-[#FACC15]" />
                        <span className="text-xs font-bold text-white">
                          #{row.rank} · {row.name} (مستوى {row.lvl})
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#FACC15] tabular-nums">
                        {row.pts}
                      </span>
                    </div>
                  ))}
                </div>

                {onSwitchAccount && (
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <p className="text-xs font-bold text-[#CBD5E1] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span>تبديل الحساب لاختبار البيانات المستقلة:</span>
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchAccount('أحمد', false);
                          setOverlay(null);
                        }}
                        className={`min-h-[40px] rounded-xl border text-xs font-bold ${
                          playerName === 'أحمد'
                            ? 'bg-[#FACC15] border-[#FACC15] text-[#061814]'
                            : 'bg-[#041820] border-white/15 text-white'
                        }`}
                      >
                        حساب 1: أحمد (م12)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchAccount('سلطان المري', false);
                          setOverlay(null);
                        }}
                        className={`min-h-[40px] rounded-xl border text-xs font-bold ${
                          playerName === 'سلطان المري'
                            ? 'bg-[#FACC15] border-[#FACC15] text-[#061814]'
                            : 'bg-[#041820] border-white/15 text-white'
                        }`}
                      >
                        حساب 2: سلطان (م7)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {overlay === 'notifications' && (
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
                    setOverlay(null);
                    onOpenRules();
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#0B3948] border border-[#22D3EE]/40 text-xs font-bold text-[#FACC15]"
                >
                  فتح دليل قواعد اللعب
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
