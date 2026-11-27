import {
  CardSelectionSource,
  PlayingCardData,
  PrototypeBoardState,
} from '../types/prototype';
import { getSuitSymbol } from './prototypeGameController';

export type TutorialTargetSpec =
  | { zone: 'bank' }
  | { zone: 'hand'; cardId: string }
  | { zone: 'door'; doorIndex: number }
  | { zone: 'center'; pileIndex: number }
  | { zone: 'end-turn' };

export type TutorialPlayerAction =
  | { type: 'select'; cardId: string; source: CardSelectionSource }
  | { type: 'center'; pileIndex: number }
  | { type: 'door'; doorIndex: number }
  | { type: 'end-turn' }
  | { type: 'draw' };

export interface TutorialStepSpec {
  index: number;
  title: string;
  whatToChoose: string;
  whyChooseIt: string;
  target: TutorialTargetSpec;
  wrongActionHint: string;
}

export const TUTORIAL_STEPS: TutorialStepSpec[] = [
  {
    index: 0,
    title: '١. ابدأ دائماً بورقة البنك',
    whatToChoose: 'اضغط على بطاقة البنك المكشوفة (2♦) لتحديدها.',
    whyChooseIt:
      'هدفك في «خلّص بنكك» هو تفريغ البنك بالكامل قبل الخصوم؛ لذلك أي فرصة تنزل فيها ورقة من البنك هي أولوية قصوى.',
    target: { zone: 'bank' },
    wrongActionHint: 'ابدأ أولاً بالضغط على بطاقة البنك (2♦) في منصة البنك.',
  },
  {
    index: 1,
    title: '٢. الكومة التصاعدية (A → K)',
    whatToChoose: 'اضغط على الكومة المركزية الأولى (A♠) لوضع (2♦) فوقها.',
    whyChooseIt:
      'الكومتان التصاعديتان تبدآن من (A) حتى (K) بالرقم فقط دون اشتراط تشابه الشكل، وتنزيل (2♦) يكشف البطاقة التالية في بنكك.',
    target: { zone: 'center', pileIndex: 0 },
    wrongActionHint: 'ضع بطاقة (2♦) على الكومة المركزية الأولى التي تحمل (A♠).',
  },
  {
    index: 2,
    title: '٣. واصل التسلسل من أوراق يدك',
    whatToChoose: 'اختر بطاقة (3♦) من يدك في الأسفل.',
    whyChooseIt:
      'بما أن الكومة الأولى وصلت إلى (2♦)، صارت تقبل (3) مباشرة. اللعب من يدك يبني التسلسل ويفتح مجالاً لحركات إضافية في نفس الدور.',
    target: { zone: 'hand', cardId: 'tut_hand_3d' },
    wrongActionHint: 'اضغط على بطاقة (3♦) من أوراق يدك في الأسفل.',
  },
  {
    index: 3,
    title: '٤. أكمل التسلسل على الكومة الأولى',
    whatToChoose: 'ضع (3♦) فوق (2♦) في الكومة المركزية الأولى.',
    whyChooseIt:
      'تستطيع لعب أي عدد متاح من الأوراق في الوسط خلال دورك طالما التسلسل الرقمي صحيح.',
    target: { zone: 'center', pileIndex: 0 },
    wrongActionHint: 'اضغط على الكومة المركزية الأولى (2♦) لوضع (3♦) فوقها.',
  },
  {
    index: 4,
    title: '٥. استثمر أوراق الأبواب الخمسة',
    whatToChoose: 'اضغط على بطاقة (5♣) الموجودة في الباب 4.',
    whyChooseIt:
      'الورقة الظاهرة أعلى كل باب متاحة للّعب في كومات الوسط! الكومة الثانية عليها (4♥) وتحتاج (5) مباشرة.',
    target: { zone: 'door', doorIndex: 3 },
    wrongActionHint: 'اضغط على بطاقة (5♣) داخل الباب 4.',
  },
  {
    index: 5,
    title: '٦. اربط الباب بالكومة المركزية',
    whatToChoose: 'اضغط على الكومة المركزية الثانية (4♥) لوضع (5♣) فوقها.',
    whyChooseIt:
      'تفريغ الأبواب يبقي خياراتك مفتوحة ويسمح لك بترتيب أوراق يدك فيها لاحقاً.',
    target: { zone: 'center', pileIndex: 1 },
    wrongActionHint: 'ضع (5♣) على الكومة المركزية الثانية التي تحمل (4♥).',
  },
  {
    index: 6,
    title: '٧. استغل الورقة المكشوفة الجديدة في البنك',
    whatToChoose: 'اضغط على بطاقة البنك الجديدة (Q♥).',
    whyChooseIt:
      'انتبه دائماً للورقة التي تنكشف بعد كل حركة! الكومة الثالثة التنازلية عليها (K♦) وتستقبل (Q) فوراً.',
    target: { zone: 'bank' },
    wrongActionHint: 'حدد بطاقة البنك الجديدة (Q♥) من منصة البنك.',
  },
  {
    index: 7,
    title: '٨. الكومة التنازلية (K → A)',
    whatToChoose: 'ضع (Q♥) فوق (K♦) في الكومة المركزية الثالثة.',
    whyChooseIt:
      'الكومتان التنازليتان تمشيان بالعكس من الملك (K) نزولاً إلى الآس (A). الآن بقيت بطاقة واحدة فقط في بنكك (9♠)!',
    target: { zone: 'center', pileIndex: 2 },
    wrongActionHint: 'اضغط على الكومة المركزية الثالثة (K♦) لوضع (Q♥) فوقها.',
  },
  {
    index: 8,
    title: '٩. شرط إنهاء الدور الإلزامي',
    whatToChoose: 'اختر بطاقة (7♥) من يدك في الأسفل.',
    whyChooseIt:
      'بطاقة بنكك الأخيرة (9♠) لا يمكن لعبها الآن لأن الكومة الرابعة (J♦) تحتاج (10) أولاً. وكي تنهي دورك، يشترط القانون نقل ورقة واحدة على الأقل من يدك إلى أحد الأبواب.',
    target: { zone: 'hand', cardId: 'tut_hand_7h' },
    wrongActionHint: 'اختر (7♥) من يدك لنقلها إلى أحد الأبواب وتمهيد إنهاء الدور.',
  },
  {
    index: 9,
    title: '١٠. رتّب الورقة في الباب 1',
    whatToChoose: 'اضغط على الباب 1 (الذي يحمل 8♠) لوضع (7♥) فيه.',
    whyChooseIt:
      'الأبواب تستقبل أي بطاقة من يدك بحرّية؛ وضع (7♥) على (8♠) يحفظ ترتيباً مريحاً للنظر ويفعّل زر «إنهاء الدور» فوراً.',
    target: { zone: 'door', doorIndex: 0 },
    wrongActionHint: 'اضغط على الباب 1 (اليمين، يحمل 8♠) لوضع (7♥) بداخله.',
  },
  {
    index: 10,
    title: '١١. إنهاء الدور وتجديد اليد',
    whatToChoose: 'اضغط زر «إنهاء الدور» الذهبي في الزاوية.',
    whyChooseIt:
      'سينفّذ الخصم حركته ثم يعود الدور إليك مع تعويض أوراق يدك تلقائياً من السحبة لتعود إلى 5 أوراق.',
    target: { zone: 'end-turn' },
    wrongActionHint: 'اضغط زر «إنهاء الدور» لتنتقل النوبة للخصم ويعود الدور إليك.',
  },
  {
    index: 11,
    title: '١٢. الفرصة الذهبية لإنهاء البنك',
    whatToChoose: 'اضغط على آخر بطاقة في البنك (9♠).',
    whyChooseIt:
      'لعب الخصم (10♣) فوق (J♦) في الكومة الرابعة! وهذا فتح الطريق تماماً لورقتك الأخيرة (9♠) لتخلّص بنكك وتفوز فوراً.',
    target: { zone: 'bank' },
    wrongActionHint: 'اضغط على بطاقة البنك الأخيرة (9♠) في منصة البنك.',
  },
  {
    index: 12,
    title: '١٣. ضربة الفوز — خلّص بنكك!',
    whatToChoose: 'ضع (9♠) فوق (10♣) في الكومة المركزية الرابعة.',
    whyChooseIt:
      'بمجرد وضع آخر بطاقة من البنك في الوسط يصبح رصيد بنكك صفراً وتنتهي الجولة بفوزك الفوري مهما بقي في يدك أو أبوابك!',
    target: { zone: 'center', pileIndex: 3 },
    wrongActionHint: 'ضع (9♠) فوق (10♣) في الكومة المركزية الرابعة لإعلان الفوز!',
  },
];

export function createTutorialBoardState(): PrototypeBoardState {
  const centerPiles: PlayingCardData[][] = [
    [{ id: 'tut_center_as', suit: 'spades', rank: 'A' }],
    [{ id: 'tut_center_4h', suit: 'hearts', rank: '4' }],
    [{ id: 'tut_center_kd', suit: 'diamonds', rank: 'K' }],
    [{ id: 'tut_center_jd', suit: 'diamonds', rank: 'J' }],
  ];

  // Bottom -> Top (top card is 2♦)
  const playerBank: PlayingCardData[] = [
    { id: 'tut_bank_9s', suit: 'spades', rank: '9' },
    { id: 'tut_bank_qh', suit: 'hearts', rank: 'Q' },
    { id: 'tut_bank_2d', suit: 'diamonds', rank: '2' },
  ];

  const playerDoors: PlayingCardData[][] = [
    [{ id: 'tut_door0_8s', suit: 'spades', rank: '8' }],
    [{ id: 'tut_door1_3h', suit: 'hearts', rank: '3' }],
    [{ id: 'tut_door2_ks', suit: 'spades', rank: 'K' }],
    [{ id: 'tut_door3_5c', suit: 'clubs', rank: '5' }],
    [{ id: 'tut_door4_9d', suit: 'diamonds', rank: '9' }],
  ];

  const playerHand: PlayingCardData[] = [
    { id: 'tut_hand_3d', suit: 'diamonds', rank: '3' },
    { id: 'tut_hand_8c', suit: 'clubs', rank: '8' },
    { id: 'tut_hand_ac', suit: 'clubs', rank: 'A' },
    { id: 'tut_hand_7h', suit: 'hearts', rank: '7' },
    { id: 'tut_hand_kc', suit: 'clubs', rank: 'K' },
  ];

  const drawPile: PlayingCardData[] = [
    { id: 'tut_draw_6s', suit: 'spades', rank: '6' },
    { id: 'tut_draw_4d', suit: 'diamonds', rank: '4' },
    { id: 'tut_draw_7d', suit: 'diamonds', rank: '7' },
    { id: 'tut_draw_2c', suit: 'clubs', rank: '2' },
  ];

  const opponentDoors: (PlayingCardData | null)[] = [
    { id: 'tut_opp_8c', suit: 'clubs', rank: '8' },
    { id: 'tut_opp_jd', suit: 'diamonds', rank: 'J' },
    { id: 'tut_opp_2h', suit: 'hearts', rank: '2' },
    { id: 'tut_opp_6c', suit: 'clubs', rank: '6' },
    { id: 'tut_opp_qc', suit: 'clubs', rank: 'Q' },
  ];

  return {
    matchLabel: 'تدريب تفاعلي · بدون وقت',
    isAiMatch: true,
    difficulty: 'beginner',
    turnOwner: 'player',
    turnSecondsLeft: 0,
    turnDurationSeconds: 0,
    turnNumber: 1,
    drawPile,
    centerPiles,
    playerHand,
    playerBank,
    playerDoors,
    opponentHandCount: 5,
    opponentBankCount: 4,
    opponentDoors,
    selected: null,
    statusMessage: TUTORIAL_STEPS[0].whatToChoose,
    deckReshuffleCount: 0,
    movesPlayed: 0,
    hasMovedHandToDoorThisTurn: false,
    isTutorial: true,
    tutorialStepIndex: 0,
  };
}

export function getTutorialStep(state: PrototypeBoardState): TutorialStepSpec | null {
  if (!state.isTutorial) return null;
  const idx = state.tutorialStepIndex ?? 0;
  return TUTORIAL_STEPS[idx] ?? null;
}

export function isTutorialMoveAllowed(
  state: PrototypeBoardState,
  action: TutorialPlayerAction
): { allowed: boolean; reason?: string } {
  if (!state.isTutorial) return { allowed: true };
  if (state.turnOwner !== 'player') {
    return { allowed: false, reason: 'انتظر انتهاء حركة الخصم الآن...' };
  }

  const step = getTutorialStep(state);
  if (!step) return { allowed: true };

  if (action.type === 'draw') {
    return {
      allowed: false,
      reason: 'لا تحتاج للسحب في هذا القيم التجريبي — اتبع الخطوة المحددة.',
    };
  }

  const { target, wrongActionHint } = step;

  if (target.zone === 'bank') {
    if (action.type === 'select' && action.source.zone === 'bank') {
      return { allowed: true };
    }
    return { allowed: false, reason: wrongActionHint };
  }

  if (target.zone === 'hand') {
    if (
      action.type === 'select' &&
      action.source.zone === 'hand' &&
      action.cardId === target.cardId
    ) {
      return { allowed: true };
    }
    return { allowed: false, reason: wrongActionHint };
  }

  if (target.zone === 'door') {
    // Either selecting a card FROM that door or placing a selected card INTO that door
    if (
      action.type === 'select' &&
      action.source.zone === 'door' &&
      action.source.doorIndex === target.doorIndex &&
      !state.selected
    ) {
      return { allowed: true };
    }
    if (
      action.type === 'door' &&
      state.selected &&
      action.doorIndex === target.doorIndex
    ) {
      return { allowed: true };
    }
    return { allowed: false, reason: wrongActionHint };
  }

  if (target.zone === 'center') {
    if (action.type === 'center' && action.pileIndex === target.pileIndex) {
      return { allowed: true };
    }
    return { allowed: false, reason: wrongActionHint };
  }

  if (target.zone === 'end-turn') {
    if (action.type === 'end-turn') {
      return { allowed: true };
    }
    return { allowed: false, reason: wrongActionHint };
  }

  return { allowed: false, reason: wrongActionHint };
}

export function simulateTutorialOpponentTurn(
  state: PrototypeBoardState
): PrototypeBoardState {
  const playedCard: PlayingCardData = {
    id: 'tut_opp_play_10c',
    suit: 'clubs',
    rank: '10',
  };

  // Place 10♣ onto Center Pile 3 (J♦ -> 10♣) to unlock the player's final Bank card (9♠)
  const centerPiles = state.centerPiles.map((pile, idx) =>
    idx === 3 ? [...pile, playedCard] : [...pile]
  );

  // Replenish player hand back up to 5 cards from drawPile
  const drawPile = [...state.drawPile];
  const playerHand = [...state.playerHand];
  let replenishedCount = 0;
  while (playerHand.length < 5 && drawPile.length > 0) {
    const nextCard = drawPile.pop();
    if (!nextCard) break;
    playerHand.push(nextCard);
    replenishedCount += 1;
  }

  const nextStepIndex = Math.min(TUTORIAL_STEPS.length - 1, (state.tutorialStepIndex ?? 10) + 1);
  const nextStep = TUTORIAL_STEPS[nextStepIndex];

  return {
    ...state,
    drawPile,
    centerPiles,
    playerHand,
    opponentBankCount: Math.max(1, state.opponentBankCount - 1),
    turnOwner: 'player',
    turnNumber: state.turnNumber + 1,
    turnSecondsLeft: 0,
    hasMovedHandToDoorThisTurn: false,
    tutorialStepIndex: nextStepIndex,
    statusMessage: `لعب الخصم ${playedCard.rank}${getSuitSymbol(playedCard.suit)} على الكومة ٤${
      replenishedCount > 0 ? ` وعُوّضت يدك بـ ${replenishedCount} بطاقة` : ''
    } — ${nextStep?.whatToChoose ?? 'دورك الآن'}`,
  };
}
