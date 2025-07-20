// Simple mock subscription/trial logic

// DEPRECATED: All subscription logic now uses the backend API and Stripe. This file is no longer used.

export type SubscriptionStatus = 'trial' | 'active' | 'none';

export interface SubscriptionInfo {
  status: SubscriptionStatus;
  trialEndsAt?: string; // ISO date string
  plan: 'Pro';
}

// Simulate a user subscription state in localStorage
const SUB_KEY = 'journeyai_subscription';
const TRIAL_DAYS = 7;

function getTrialEndDate(): string {
  const start = new Date();
  start.setDate(start.getDate() + TRIAL_DAYS);
  return start.toISOString();
}

export function getSubscriptionInfo(): SubscriptionInfo {
  const raw = localStorage.getItem(SUB_KEY);
  if (!raw) {
    // Start trial on first access
    const trialEndsAt = getTrialEndDate();
    localStorage.setItem(
      SUB_KEY,
      JSON.stringify({ status: 'trial', trialEndsAt, plan: 'Pro' })
    );
    return { status: 'trial', trialEndsAt, plan: 'Pro' };
  }
  return JSON.parse(raw);
}

export function subscribeToPlan(): SubscriptionInfo {
  const info: SubscriptionInfo = { status: 'active', plan: 'Pro' };
  localStorage.setItem(SUB_KEY, JSON.stringify(info));
  return info;
}

export function daysLeft(trialEndsAt?: string): number {
  if (!trialEndsAt) return 0;
  const now = new Date();
  const end = new Date(trialEndsAt);
  const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 0);
}
