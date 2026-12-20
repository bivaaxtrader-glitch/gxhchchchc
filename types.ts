
import { LanguageCode } from "./translations";

export type AccountType = 'DEMO' | 'REAL' | 'TOURNAMENT' | 'BONUS';
export type UserRole = 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'FINANCE_MANAGER' | 'SUPPORT_AGENT' | 'RISK_MANAGER';

export interface Asset {
  id: string;
  name: string;
  profitability: number;
  symbol: string;
  basePrice: number; 
  category: 'FOREX' | 'CRYPTO' | 'COMMODITIES' | 'STOCKS' | 'INDICES';
  status: 'OPEN' | 'CLOSED';
  nextOpen?: string;
}

export interface Candlestick {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Trade {
  id: string;
  asset: string;
  amount: number;
  type: 'HIGHER' | 'LOWER';
  entryPrice: number;
  exitPrice?: number;
  timestamp: number;
  expiry: number;
  status: 'OPEN' | 'WON' | 'LOST' | 'SOLD';
  payout?: number;
  accountType: AccountType;
  tournamentId?: string; 
  targetOutcome?: 'WIN' | 'LOSS';
  currencySymbol?: string; 
  currencyRate?: number; 
}

export interface MarketSignal {
  prediction: 'HIGHER' | 'LOWER' | 'NEUTRAL';
  confidence: number;
  reasoning: string;
}

export interface SignalItem {
  id: string;
  asset: string;
  symbol: string;
  timeAgo: string;
  type: 'HIGHER' | 'LOWER';
  targetTime: string;
  investment: number;
  timeframe: string;
  progress: number;
  reason?: string;
}

export interface UserSettings {
  oneClickTrade: boolean;
  tradeConfirmations: boolean;
  soundEffects: boolean;
  language: LanguageCode;
  theme: 'LIGHT' | 'DARK';
  twoFactorAuth: boolean;
  currency: string;
  timezone: string; 
}

export interface Tournament {
  id: string;
  name: string;
  prizePool: number;
  entryFee: number;
  status: 'LIVE' | 'UPCOMING' | 'FINISHED';
  participants: number;
  startingBalance: number;
  startTime: number; 
  endTime: number;   
  image: string;
}

export interface LeaderboardUser {
  rank: number;
  username: string;
  profit: number;
  trades: number;
}

export interface FinancialTransaction {
  id: string;
  userId: string;
  username: string; 
  type: 'DEPOSIT' | 'WITHDRAWAL';
  amount: number;
  bonusAmount?: number; 
  usdAmount?: number; 
  turnoverRequired?: number; 
  totalCredited?: number;
  currency?: string; 
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
  method: string; 
  accountNumber?: string; 
  transactionId?: string; 
  screenshotUrl?: string;
  promoCode?: string | null;
  timestamp: number;
  cancellationNote?: string;
}

export interface ReferralStats {
  totalInvited: number;
  activeTraders: number;
  totalCommission: number;
  pendingPayout: number;
  referralCode: string;
  tier: 'SILVER' | 'GOLD' | 'PLATINUM';
}

export interface ReferralUser {
  id: string;
  userId: string; 
  country: string;
  totalDeposited: number;
  totalTraded: number;
  netPnL: number; 
  commissionGenerated: number; 
  joinedDate: number;
}

export interface PaymentMethodConfig {
  id: string;
  name: string;
  type: 'FIAT' | 'CRYPTO';
  currency: 'BDT' | 'USD';
  minDeposit: number;
  maxDeposit: number;
  feePercent: number;
  instructions: string;
  numbers?: string[]; 
  walletAddress?: string; 
  network?: string; 
  qrCodeUrl?: string; 
  isActive: boolean;
  isOnDeposit: boolean;
  isOnWithdraw: boolean;
  iconUrl?: string;
}

export interface BonusCode {
  id?: string;
  code: string;
  percent: number; 
  turnoverMultiplier: number; 
  minDeposit: number;
  isActive: boolean;
  usageCount: number;
}

export interface SupportChat {
  id: string; 
  userName: string;
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number; 
  messages: ChatMessage[];
  status: 'OPEN' | 'CLOSED';
}

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'admin';
  timestamp: number;
  read: boolean;
  attachmentType?: 'image' | 'audio';
  attachmentUrl?: string;
}

export interface UserData {
    uid: string;
    email: string;
    username: string;
    role: UserRole;
    realBalance: number;
    demoBalance: number;
    affiliateBalance: number; 
    referrerId?: string | null; 
    referralCode?: string; 
    turnoverTarget?: number; 
    totalTraded?: number;
    verificationStatus?: string;
    createdAt: any;
    totalDeposited?: number;
    accountId: string;
    hasSeenOnboarding?: boolean;
    isBlocked?: boolean; 
    lockedBonus: number; // This acts as the Bonus Account Balance
}

export type IndicatorType = 'SMA' | 'EMA' | 'BOLLINGER' | 'RSI' | 'MACD' | 'PARABOLIC' | 'FRACTAL' | 'ZIGZAG' | 'ALLIGATOR' | 'SUPERTREND' | 'DONCHIAN' | 'ICHIMOKU' | 'STOCH' | 'CCI' | 'ADX' | 'ATR' | 'MOMENTUM' | 'BULLS' | 'BEARS' | 'DEMARKER';

export interface ActiveIndicator {
    id: string;
    type: IndicatorType;
    period?: number;
    color?: string;
    width?: number;
    stdDev?: number; 
    settings?: any; 
}

export type DrawingToolType = 'HORIZONTAL' | 'VERTICAL' | 'TREND' | 'RAY' | 'FIB' | 'RECT' | 'CHANNEL' | null;

export interface Point {
    time: number;
    price: number;
}

export interface DrawingObject {
    id: string;
    type: DrawingToolType;
    points: Point[];
    color: string;
    width: number;
    isFinished: boolean;
}
