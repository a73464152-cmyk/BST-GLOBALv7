export interface VipPackage {
  level: number; // 1..7
  code: string; // 'VIP1'..'VIP7'
  price: number; // in Dirhams (MAD / درهم)
  dailyRatePercent: number; // 10
  durationDays: number; // 30
  dailyProfit: number; // price * 0.10
  totalProfit: number; // dailyProfit * 30
}

export const VIP_DURATION_DAYS = 30;
export const VIP_DAILY_RATE_PERCENT = 10;

export const VIP_PACKAGES: VipPackage[] = [
  {
    level: 1,
    code: 'VIP1',
    price: 100,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 10,
    totalProfit: 300,
  },
  {
    level: 2,
    code: 'VIP2',
    price: 250,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 25,
    totalProfit: 750,
  },
  {
    level: 3,
    code: 'VIP3',
    price: 400,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 40,
    totalProfit: 1200,
  },
  {
    level: 4,
    code: 'VIP4',
    price: 750,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 75,
    totalProfit: 2250,
  },
  {
    level: 5,
    code: 'VIP5',
    price: 1000,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 100,
    totalProfit: 3000,
  },
  {
    level: 6,
    code: 'VIP6',
    price: 1500,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 150,
    totalProfit: 4500,
  },
  {
    level: 7,
    code: 'VIP7',
    price: 2000,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 200,
    totalProfit: 6000,
  },
  {
    level: 8,
    code: 'VIP8',
    price: 3000,
    dailyRatePercent: VIP_DAILY_RATE_PERCENT,
    durationDays: VIP_DURATION_DAYS,
    dailyProfit: 300,
    totalProfit: 9000,
  },
];

export function formatCurrency(amount: number, lang: 'ar' | 'en'): string {
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return lang === 'ar' ? `${formatted} د.م.` : `${formatted} MAD`;
}
