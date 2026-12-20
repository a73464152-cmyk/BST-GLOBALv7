import type { AuthMethod, AuthMode } from '../data/translations';
import { VIP_DURATION_DAYS, VIP_PACKAGES } from '../data/vipPackages';

export interface ReferralNode {
  id: string;
  tier: 1 | 2 | 3;
  identifier: string;
  joinedAt: string;
  activeVip: number;
  investedAmount: number;
  totalCommissionEarned: number;
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'vip_purchase' | 'daily_profit' | 'referral_bonus' | 'vip_expired';
  amount: number;
  createdAt: string;
  note: string;
  status?: 'pending' | 'completed';
  method?: string;
  txRef?: string;
  receiptName?: string;
}

export interface ActiveVipSubscription {
  level: number;
  code: string;
  price: number;
  dailyRatePercent: number;
  durationDays: number;
  dailyProfit: number;
  startedAt: string;
  expiresAt: string;
  lastSettledDate: string; // YYYY-MM-DD (UTC/local day key)
  daysSettled: number;
  totalEarned: number;
  status: 'active' | 'expired';
}

export interface StoredAccount {
  id: string;
  mode: AuthMode;
  method: AuthMethod;
  identifier: string;
  inviteCode: string;
  referredByCode?: string;
  createdAt: string;
  balance: number;
  vipLevel: number;
  activeSubscription?: ActiveVipSubscription;
  totalEarned: number;
  referralCommissionTotal: number;
  teamMembers: ReferralNode[];
  transactions: WalletTransaction[];
}

const ACCOUNTS_KEY = 'bst_global_accounts_v1';
const ACTIVE_ACCOUNT_KEY = 'bst_global_active_account_v1';

const DAY_MS = 24 * 60 * 60 * 1000;

export function getDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMsUntilNextMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(1000, next.getTime() - now.getTime());
}

export function normalizeIdentifier(identifier: string): string {
  return identifier.trim().toLowerCase();
}

export function generateInviteCode(seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `BST${code}`;
}

export function maskIdentifier(identifier: string): string {
  const clean = identifier.trim();
  if (clean.includes('@')) {
    const [user, domain] = clean.split('@');
    const prefix = user.slice(0, 2);
    return `${prefix}***@${domain}`;
  }
  if (clean.length > 6) {
    return `${clean.slice(0, 4)}****${clean.slice(-2)}`;
  }
  return clean;
}

function readAccountsMap(): Record<string, StoredAccount> {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StoredAccount>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, StoredAccount>): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function settleAccountSubscriptions(account: StoredAccount, now: Date = new Date()): {
  account: StoredAccount;
  changed: boolean;
} {
  const sub = account.activeSubscription;
  if (!sub || sub.status !== 'active') {
    return { account, changed: false };
  }

  const startMs = new Date(sub.startedAt).getTime();
  const expiresMs = new Date(sub.expiresAt).getTime();
  const nowMs = now.getTime();

  const startDay = new Date(new Date(sub.startedAt).getFullYear(), new Date(sub.startedAt).getMonth(), new Date(sub.startedAt).getDate()).getTime();
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const elapsedDays = Math.max(0, Math.floor((todayDay - startDay) / DAY_MS));
  const targetSettledDays = Math.min(sub.durationDays, elapsedDays);

  let changed = false;
  let nextBalance = account.balance;
  let nextTotalEarned = account.totalEarned;
  let nextDaysSettled = sub.daysSettled;
  let nextSubEarned = sub.totalEarned;
  const nextTransactions = [...account.transactions];

  if (targetSettledDays > sub.daysSettled) {
    const pendingDays = targetSettledDays - sub.daysSettled;
    const payout = Number((pendingDays * sub.dailyProfit).toFixed(2));
    nextBalance = Number((nextBalance + payout).toFixed(2));
    nextTotalEarned = Number((nextTotalEarned + payout).toFixed(2));
    nextDaysSettled = targetSettledDays;
    nextSubEarned = Number((nextSubEarned + payout).toFixed(2));
    changed = true;

    nextTransactions.unshift({
      id: `tx-profit-${nowMs}-${pendingDays}`,
      type: 'daily_profit',
      amount: payout,
      createdAt: now.toISOString(),
      note:
        pendingDays === 1
          ? `${sub.code} daily profit (10%)`
          : `${sub.code} daily profit (${pendingDays} days × 10%)`,
    });
  }

  const isExpired = nowMs >= expiresMs || nextDaysSettled >= sub.durationDays;
  if (isExpired) {
    changed = true;
    nextTransactions.unshift({
      id: `tx-exp-${nowMs}`,
      type: 'vip_expired',
      amount: 0,
      createdAt: now.toISOString(),
      note: `${sub.code} 30-day cycle ended`,
    });

    const updated: StoredAccount = {
      ...account,
      balance: nextBalance,
      totalEarned: nextTotalEarned,
      vipLevel: 0,
      activeSubscription: {
        ...sub,
        daysSettled: nextDaysSettled,
        totalEarned: nextSubEarned,
        lastSettledDate: getDayKey(now),
        status: 'expired',
      },
      transactions: nextTransactions.slice(0, 60),
    };
    return { account: updated, changed: true };
  }

  if (changed) {
    const updated: StoredAccount = {
      ...account,
      balance: nextBalance,
      totalEarned: nextTotalEarned,
      activeSubscription: {
        ...sub,
        daysSettled: nextDaysSettled,
        totalEarned: nextSubEarned,
        lastSettledDate: getDayKey(now),
      },
      transactions: nextTransactions.slice(0, 60),
    };
    return { account: updated, changed: true };
  }

  void startMs;
  return { account, changed: false };
}

export function getActiveAccountId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_ACCOUNT_KEY);
  } catch {
    return null;
  }
}

export function setActiveAccountId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_ACCOUNT_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getAccountById(id: string | null): StoredAccount | null {
  if (!id) return null;
  const map = readAccountsMap();
  const existing = map[id];
  if (!existing) return null;

  const { account: settled, changed } = settleAccountSubscriptions(existing);
  if (changed) {
    map[id] = settled;
    writeAccountsMap(map);
  }
  return settled;
}

export function parseInviteCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get('ref') || params.get('invite') || params.get('code') || '').trim();
    return raw.toUpperCase();
  } catch {
    return '';
  }
}

export function buildInviteShareUrl(inviteCode: string): string {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('ref', inviteCode);
    return url.toString();
  } catch {
    return `?ref=${encodeURIComponent(inviteCode)}`;
  }
}

function creditUplineReferralCommission(
  map: Record<string, StoredAccount>,
  inviterCode: string,
  buyerAccount: StoredAccount,
  purchaseAmount: number,
): void {
  const cleanCode = inviterCode.trim().toUpperCase();
  if (!cleanCode) return;

  const tier1Owner = Object.values(map).find(
    (acc) => acc.inviteCode.toUpperCase() === cleanCode && acc.id !== buyerAccount.id,
  );
  if (!tier1Owner) return;

  const nowIso = new Date().toISOString();
  const rates: { tier: 1 | 2 | 3; rate: number }[] = [
    { tier: 1, rate: 0.12 },
    { tier: 2, rate: 0.02 },
    { tier: 3, rate: 0.01 },
  ];

  let currentOwner: StoredAccount | undefined = tier1Owner;

  for (const { tier, rate } of rates) {
    if (!currentOwner) break;
    const bonus = Number((purchaseAmount * rate).toFixed(2));
    const existingMemberIdx = currentOwner.teamMembers.findIndex(
      (m) => m.id === buyerAccount.id && m.tier === tier,
    );

    const nextMembers = [...currentOwner.teamMembers];
    if (existingMemberIdx >= 0) {
      const prev = nextMembers[existingMemberIdx];
      nextMembers[existingMemberIdx] = {
        ...prev,
        activeVip: Math.max(prev.activeVip, buyerAccount.vipLevel),
        investedAmount: Number((prev.investedAmount + purchaseAmount).toFixed(2)),
        totalCommissionEarned: Number((prev.totalCommissionEarned + bonus).toFixed(2)),
      };
    } else {
      nextMembers.unshift({
        id: buyerAccount.id,
        tier,
        identifier: maskIdentifier(buyerAccount.identifier),
        joinedAt: nowIso,
        activeVip: buyerAccount.vipLevel,
        investedAmount: purchaseAmount,
        totalCommissionEarned: bonus,
      });
    }

    const nextTx: WalletTransaction = {
      id: `tx-ref-${tier}-${Date.now()}-${currentOwner.id.slice(-4)}`,
      type: 'referral_bonus',
      amount: bonus,
      createdAt: nowIso,
      note: `Tier ${tier} (${Math.round(rate * 100)}%) from ${maskIdentifier(buyerAccount.identifier)}`,
    };

    map[currentOwner.id] = {
      ...currentOwner,
      balance: Number((currentOwner.balance + bonus).toFixed(2)),
      totalEarned: Number((currentOwner.totalEarned + bonus).toFixed(2)),
      referralCommissionTotal: Number((currentOwner.referralCommissionTotal + bonus).toFixed(2)),
      teamMembers: nextMembers,
      transactions: [nextTx, ...currentOwner.transactions].slice(0, 60),
    };

    const nextCode = currentOwner.referredByCode;
    currentOwner = nextCode
      ? Object.values(map).find(
          (acc) => acc.inviteCode.toUpperCase() === nextCode.toUpperCase() && acc.id !== buyerAccount.id,
        )
      : undefined;
  }
}

export function upsertAccountOnAuth(params: {
  mode: AuthMode;
  method: AuthMethod;
  identifier: string;
  inviteCodeInput?: string;
}): StoredAccount {
  const normalized = normalizeIdentifier(params.identifier);
  const id = `acc_${btoa(unescape(encodeURIComponent(normalized))).replace(/=+$/, '')}`;
  const map = readAccountsMap();
  const urlRef = parseInviteCodeFromUrl();
  const suppliedRef = (params.inviteCodeInput || urlRef || '').trim().toUpperCase();

  const existing = map[id];
  if (existing) {
    const { account: settled } = settleAccountSubscriptions(existing);
    const updated: StoredAccount = {
      ...settled,
      mode: params.mode,
      method: params.method,
      referredByCode: settled.referredByCode || suppliedRef || undefined,
    };
    map[id] = updated;
    writeAccountsMap(map);
    setActiveAccountId(id);
    return updated;
  }

  const nowIso = new Date().toISOString();
  const ownInviteCode = generateInviteCode(normalized);
  const newAccount: StoredAccount = {
    id,
    mode: params.mode,
    method: params.method,
    identifier: params.identifier.trim(),
    inviteCode: ownInviteCode,
    referredByCode: suppliedRef || undefined,
    createdAt: nowIso,
    balance: 0,
    vipLevel: 0,
    totalEarned: 0,
    referralCommissionTotal: 0,
    teamMembers: [],
    transactions: [],
  };

  if (suppliedRef) {
    const inviter = Object.values(map).find(
      (acc) => acc.inviteCode.toUpperCase() === suppliedRef && acc.id !== id,
    );
    if (inviter) {
      const node: ReferralNode = {
        id,
        tier: 1,
        identifier: maskIdentifier(newAccount.identifier),
        joinedAt: nowIso,
        activeVip: 0,
        investedAmount: 0,
        totalCommissionEarned: 0,
      };
      map[inviter.id] = {
        ...inviter,
        teamMembers: [node, ...inviter.teamMembers],
      };
    }
  }

  map[id] = newAccount;
  writeAccountsMap(map);
  setActiveAccountId(id);
  return newAccount;
}

export function depositToAccount(
  accountId: string,
  amount: number,
  meta?: {
    method?: string;
    txRef?: string;
    receiptName?: string;
    status?: 'pending' | 'completed';
  },
): StoredAccount | null {
  const cleanAmount = Number(amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) return null;

  const map = readAccountsMap();
  const existing = map[accountId];
  if (!existing) return null;

  const { account: settled } = settleAccountSubscriptions(existing);
  const status = meta?.status ?? 'completed';
  const methodLabel = meta?.method ? `${meta.method} ` : '';
  const refLabel = meta?.txRef ? ` · Ref: ${meta.txRef}` : '';

  const tx: WalletTransaction = {
    id: `tx-dep-${Date.now()}`,
    type: 'deposit',
    amount: Number(cleanAmount.toFixed(2)),
    createdAt: new Date().toISOString(),
    note:
      status === 'pending'
        ? `${methodLabel}Deposit under review${refLabel}`
        : `${methodLabel}Account recharge${refLabel}`,
    status,
    method: meta?.method,
    txRef: meta?.txRef,
    receiptName: meta?.receiptName,
  };

  const updated: StoredAccount = {
    ...settled,
    balance:
      status === 'completed'
        ? Number((settled.balance + cleanAmount).toFixed(2))
        : settled.balance,
    transactions: [tx, ...settled.transactions].slice(0, 60),
  };

  map[accountId] = updated;
  writeAccountsMap(map);
  return updated;
}

export function withdrawFromAccount(
  accountId: string,
  amount: number,
  meta?: {
    method?: string;
    destination?: string;
  },
): { ok: true; account: StoredAccount } | { ok: false; error: 'insufficient' | 'invalid' } {
  const cleanAmount = Number(amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    return { ok: false, error: 'invalid' };
  }

  const map = readAccountsMap();
  const existing = map[accountId];
  if (!existing) return { ok: false, error: 'invalid' };

  const { account: settled } = settleAccountSubscriptions(existing);
  if (settled.balance < cleanAmount) {
    return { ok: false, error: 'insufficient' };
  }

  const destLabel = meta?.destination ? ` → ${meta.destination}` : '';
  const methodLabel = meta?.method ? `${meta.method} ` : '';
  const tx: WalletTransaction = {
    id: `tx-wdr-${Date.now()}`,
    type: 'withdraw',
    amount: Number(cleanAmount.toFixed(2)),
    createdAt: new Date().toISOString(),
    note: `${methodLabel}Withdrawal request${destLabel}`,
    status: 'pending',
    method: meta?.method,
    txRef: meta?.destination,
  };

  const updated: StoredAccount = {
    ...settled,
    balance: Number((settled.balance - cleanAmount).toFixed(2)),
    transactions: [tx, ...settled.transactions].slice(0, 60),
  };

  map[accountId] = updated;
  writeAccountsMap(map);
  return { ok: true, account: updated };
}

export function purchaseVipPackage(
  accountId: string,
  level: number,
): { ok: true; account: StoredAccount } | { ok: false; error: 'insufficient' | 'not_found' } {
  const pkg = VIP_PACKAGES.find((p) => p.level === level);
  if (!pkg) return { ok: false, error: 'not_found' };

  const map = readAccountsMap();
  const existing = map[accountId];
  if (!existing) return { ok: false, error: 'not_found' };

  const { account: settled } = settleAccountSubscriptions(existing);
  if (settled.balance < pkg.price) {
    return { ok: false, error: 'insufficient' };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + VIP_DURATION_DAYS * DAY_MS);

  const tx: WalletTransaction = {
    id: `tx-vip-${Date.now()}`,
    type: 'vip_purchase',
    amount: pkg.price,
    createdAt: now.toISOString(),
    note: `Activated ${pkg.code} (${pkg.durationDays} days · 10%/day)`,
  };

  const updated: StoredAccount = {
    ...settled,
    balance: Number((settled.balance - pkg.price).toFixed(2)),
    vipLevel: pkg.level,
    activeSubscription: {
      level: pkg.level,
      code: pkg.code,
      price: pkg.price,
      dailyRatePercent: pkg.dailyRatePercent,
      durationDays: pkg.durationDays,
      dailyProfit: pkg.dailyProfit,
      startedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      lastSettledDate: getDayKey(now),
      daysSettled: 0,
      totalEarned: 0,
      status: 'active',
    },
    transactions: [tx, ...settled.transactions].slice(0, 60),
  };

  map[accountId] = updated;

  if (updated.referredByCode) {
    creditUplineReferralCommission(map, updated.referredByCode, updated, pkg.price);
  }

  const finalAccount = map[accountId];
  writeAccountsMap(map);
  return { ok: true, account: finalAccount };
}

export function getTeamStats(account: StoredAccount): {
  tier1Count: number;
  tier2Count: number;
  tier3Count: number;
  totalCount: number;
  totalCommission: number;
} {
  let tier1Count = 0;
  let tier2Count = 0;
  let tier3Count = 0;

  for (const m of account.teamMembers) {
    if (m.tier === 1) tier1Count += 1;
    else if (m.tier === 2) tier2Count += 1;
    else if (m.tier === 3) tier3Count += 1;
  }

  return {
    tier1Count,
    tier2Count,
    tier3Count,
    totalCount: account.teamMembers.length,
    totalCommission: account.referralCommissionTotal,
  };
}
