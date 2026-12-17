/**
 * Archery Types & Constants (初中簡化版)
 * Modern Olympic Games Archery Competition & Chinese Archery Heritage
 * (現代奧林匹克運動會射箭比賽 · 中國國家射箭隊榮耀與中華千年射藝傳承)
 */

export type GameState =
  | 'idle'       // Ready to draw
  | 'drawing'    // Pulling the bowstring
  | 'aiming'     // Full draw, aiming at target
  | 'released'   // Arrow just released
  | 'flight'     // Arrow in aerodynamic flight
  | 'impact'     // Arrow struck target or turf
  | 'round_end'; // Finished set of 6 arrows, awaiting match evaluation

export type CameraViewMode = 'first_person' | 'flight_chase' | 'target_view';

export type GameMode = 'learning' | 'practice';

export interface ReticlePosition {
  /** Screen position relative to the canvas (0 to 1 when inside the view). */
  x: number;
  y: number;
  visible: boolean;
}

export interface MartialRank {
  id: string;
  title: string;          // Stage title
  subtitle: string;       // Match format
  frontierPass: string;   // Iconic Olympic Archery Venue
  frontierRegion: string; // Olympic Host & Team China Milestone Context
  description: string;
  targetDistance: number; // in meters
  windRange: [number, number]; // min and max wind speed in m/s
  qualifyScore: number;   // Score needed out of 60 (6-arrow end) to advance
  targetRadius: number;   // Target face radius in meters
}

export interface HistoricalNote {
  id: string;
  frontierPass: string;
  frontierRegion: string;
  rankTitle: string;
  bowName: string;
  targetDistance: number;
  ringName: string;
  score: number;
  timeOfDay: string;
  windName: string;
  arrowIndex: number;
  headline: string;
  dynastyEra: string;
  passGeographyAndHistory: string;
  archeryTacticalInsight: string;
  classicalCitation: string;
  timestamp: number;
}

export interface BowConfig {
  id: string;
  name: string;
  dynasty: string;
  drawWeightLbs: number;
  drawLengthInches: number;
  initialVelocity: number; // m/s at full draw
  arrowMassGrams: number;  // grams
  staminaDrainRate: number; // per second
  description: string;
}

export interface ShotResult {
  arrowIndex: number;
  score: number;        // 0 to 10
  ringName: string;     // X-10環, 9環, 8環...
  distanceFromCenter: number; // meters from center pinhole
  flightTime: number;   // seconds
  flightDistance: number; // meters
  hitPosition: { x: number; y: number; z: number };
  windSpeed: number;    // m/s at launch
  windDirectionAngle: number; // radians
  thumbAngleDeg?: number;     // release clearance angle at launch
  gripTechniqueLabel?: string;
}

export interface ThumbGripState {
  /** Release clearance angle in degrees (-25° to +45°) */
  thumbAngleDeg: number;
  /** Ideal release clearance angle in degrees for the active bow & draw tension */
  optimalAngleDeg: number;
  /** Angular deviation (thumbAngleDeg - optimalAngleDeg) in degrees */
  angleErrorDeg: number;
  /** Horizontal arrow-pass clearance deflection at target plane in cm */
  clearanceDriftXCm: number;
  /** Vertical pitch deflection at target plane in cm */
  clearanceDriftYCm: number;
  /** Release technique diagnosis */
  techniqueLabel: string;
  /** True when |angleErrorDeg| <= 3.5° (clean arrow pass clearance) */
  isCrispRelease: boolean;
}

export interface WindState {
  speed: number;          // m/s
  directionAngle: number; // radians
  directionName: string;  // e.g. 東南側風
  isGusting?: boolean;
  gustIntensity?: number;
  gustDeltaSpeed?: number;
  gustDeltaAngle?: number;
  gustLabel?: string;
  gustPhase?: 'calm' | 'building' | 'peak' | 'subsiding';
  nextGustCountdownSec?: number;
}

/**
 * 初中生友善難度階梯：
 * 第 1 關幾乎靜風、靶面較大，讓學生快速上手並建立成就感；
 * 第 2–4 關循序漸進增加距離與側風挑戰。
 */
export const MARTIAL_RANKS: MartialRank[] = [
  {
    id: 'rank_wusheng',
    title: '第 1 關 · 30米入門賽',
    subtitle: '靜風熱身 · 熟習開弓與瞄準 (6箭制)',
    frontierPass: '北京奧林匹克公園射箭場',
    frontierRegion: '2008 北京奧運會 · 張娟娟奪得中國射箭奧運歷史首金福地',
    description:
      '重返 2008 北京奧運主賽場！風勢平緩、靶面較大，按「開始拉弓」、拖動畫面瞄準，再按「放箭」，掌握基本射箭手感。',
    targetDistance: 30,
    windRange: [0.0, 0.7],
    qualifyScore: 32, // 平均每箭約 5.3 環即可過關
    targetRadius: 0.72,
  },
  {
    id: 'rank_xiucai',
    title: '第 2 關 · 50米微風賽',
    subtitle: '奧運八強戰 · 輕微側風體驗 (6箭制)',
    frontierPass: '東京夢之島公園射箭場',
    frontierRegion: '2020 東京奧運會 · 東京灣濱海側風考驗區',
    description:
      '進入 50 米八強賽場，開始出現輕微海風。觀察左上角風向箭頭與準星輔助點，稍微向逆風方向微調瞄準即可命中紅心！',
    targetDistance: 50,
    windRange: [0.8, 2.0],
    qualifyScore: 36, // 平均每箭 6.0 環
    targetRadius: 0.66,
  },
  {
    id: 'rank_juren',
    title: '第 3 關 · 60米團體賽',
    subtitle: '奧運半決賽 · 側風穩定瞄準 (6箭制)',
    frontierPass: '巴黎榮軍院射箭場',
    frontierRegion: '2024 巴黎奧運會 · 中國女團（李佳蔓/楊曉蕾/安琦軒）奪銀賽場',
    description:
      '重現 2024 巴黎奧運中國女團激戰舞台！距離拉遠至 60 米且側風增強，配合準星輔助點耐心穩住再放箭。',
    targetDistance: 60,
    windRange: [1.4, 3.0],
    qualifyScore: 40, // 平均每箭約 6.7 環
    targetRadius: 0.64,
  },
  {
    id: 'rank_zhuangyuan',
    title: '第 4 關 · 70米金牌戰',
    subtitle: '奧運標準距離 · 巔峰金牌決戰 (6箭制)',
    frontierPass: '洛杉磯奧運決賽主場館',
    frontierRegion: '1984 李玲娟首奪奧運銀牌 — 2028 奧運衝金巔峰傳承',
    description:
      '挑戰奧運會正式 70 米標準距離！運用前幾關學會的順風逆風技巧，向 X-10 環金牌目標發起衝刺！',
    targetDistance: 70,
    windRange: [1.8, 4.0],
    qualifyScore: 44, // 平均每箭約 7.3 環
    targetRadius: 0.61,
  },
];

export const BOW_PRESETS: BowConfig[] = [
  {
    id: 'ming_horn_45',
    name: '青訓入門反曲弓 (輕量穩準)',
    dynasty: '現代奧運 ILF 鋁鎂合金弓把',
    drawWeightLbs: 40,
    drawLengthInches: 28,
    initialVelocity: 60,
    arrowMassGrams: 24,
    staminaDrainRate: 0.11,
    description:
      '手感輕巧穩定、體力消耗最慢，最適合初中同學輕鬆練習瞄準與放箭節奏。',
  },
  {
    id: 'qing_horn_65',
    name: '國家隊主力反曲弓 (均衡抗風)',
    dynasty: '奧運國家隊主力競技配置',
    drawWeightLbs: 48,
    drawLengthInches: 29.5,
    initialVelocity: 68,
    arrowMassGrams: 22,
    staminaDrainRate: 0.14,
    description:
      '張娟娟、李佳蔓等奧運國手同級碳纖維弓片，箭速較快、在側風中較不容易偏斜。',
  },
  {
    id: 'iron_wood_85',
    name: '奧運旗艦反曲弓 (高速破風)',
    dynasty: '現代碳纖科技 × 考工六材美學',
    drawWeightLbs: 54,
    drawLengthInches: 30.5,
    initialVelocity: 75,
    arrowMassGrams: 23,
    staminaDrainRate: 0.18,
    description:
      '專為 70 米遠距離決賽設計的高初速旗艦弓，融入中國紅與傳統角弓紋飾，抗風力最強。',
  },
];

export const MAX_ARROWS_PER_ROUND = 6;

export interface TimeOfDayPhase {
  id: string;
  shichen: string;       // Match Session label
  name: string;          // Lighting & weather condition
  progress: number;      // 0.0 to 1.0
  visibilityNote: string;
}

export const TIME_OF_DAY_PHASES: TimeOfDayPhase[] = [
  {
    id: 'sunrise_mist',
    shichen: '晨間場',
    name: '早場資格賽',
    progress: 0.0,
    visibilityNote: '清晨賽場微霧初散，柔和晨光斜照草坪，風速最為平緩',
  },
  {
    id: 'morning_clear',
    shichen: '上午場',
    name: '淘汰賽開賽',
    progress: 0.2,
    visibilityNote: '日光漸盛，五色十環靶面色彩鮮明，適合穩定發揮',
  },
  {
    id: 'forenoon_bright',
    shichen: '正午場',
    name: '晴空標準賽場',
    progress: 0.4,
    visibilityNote: '陽光充沛，射道視野最為清晰，氣流開始微幅湧動',
  },
  {
    id: 'high_sun',
    shichen: '午後場',
    name: '八強對決時段',
    progress: 0.6,
    visibilityNote: '午後日照強烈，賽場草坪熱對流引發輕微側風變化',
  },
  {
    id: 'golden_hour',
    shichen: '傍晚場',
    name: '半決賽金暉',
    progress: 0.8,
    visibilityNote: '夕陽斜照奧運看台，金色光線增添決賽氛圍',
  },
  {
    id: 'frontier_sunset',
    shichen: '決賽夜場',
    name: '金牌戰聚光燈',
    progress: 1.0,
    visibilityNote: '暮色降臨，決賽射道聚光燈點亮靶面，決戰金牌時刻',
  },
];
