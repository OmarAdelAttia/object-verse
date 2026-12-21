import type { LanguageAdapter } from '@objectverse/language-adapters';
import { BANK_RULES, type BankCommand } from '@objectverse/simulation-engine';
import { useMemo } from 'react';
import { formattingLocale } from '@/i18n/locales.ts';
import { useLocale } from '@/i18n/useLocale.ts';

export interface AmountFormat {
  /** `1,500` in English. Arabic uses Western digits, as the code beside it does. */
  readonly plain: (amount: number) => string;
  /** A change in a list: `+50`, `-30` or `0`. */
  readonly signed: (amount: number) => string;
}

export function amountFormat(locale: string): AmountFormat {
  const plain = new Intl.NumberFormat(formattingLocale(locale));
  const signed = new Intl.NumberFormat(formattingLocale(locale), { signDisplay: 'exceptZero' });
  return { plain: (amount) => plain.format(amount), signed: (amount) => signed.format(amount) };
}

export function useAmountFormat(): AmountFormat {
  const locale = useLocale();
  return useMemo(() => amountFormat(locale), [locale]);
}

const ARABIC_INDIC_ZERO = 0x0660;
const PERSIAN_ZERO = 0x06f0;

/**
 * Reads an amount as a learner types it: a whole number within the limits of the lesson. Keyboards
 * for Arabic often type Arabic-Indic digits, and a copied number can carry separators, a typographic
 * minus or invisible direction marks. Returns `null` for anything else.
 */
export function parseAmount(text: string): number | null {
  const normalized = text
    .replace(/[\u0660-\u0669]/gu, (digit) => String(digit.charCodeAt(0) - ARABIC_INDIC_ZERO))
    .replace(/[\u06f0-\u06f9]/gu, (digit) => String(digit.charCodeAt(0) - PERSIAN_ZERO))
    .replace(/[\u2212\u2012\u2013\ufe63\uff0d]/gu, '-')
    .replace(/[\s,'\u066c\u200e\u200f\u061c]/gu, '');
  if (!/^[-+]?\d{1,7}$/u.test(normalized)) return null;
  // `|| 0` turns −0, which "-0" gives, into 0.
  const amount = Number(normalized) || 0;
  return Math.abs(amount) <= BANK_RULES.largestAmount ? amount : null;
}

/** What a request needs. While the amount cannot be read, the code shows `…` in its place. */
type Request = Pick<BankCommand, 'type' | 'target'> & { readonly amount: number | null };

/** A request as the code writes it, such as `account.withdraw(150)` or `box.balance = 1000`. */
export function requestCode(adapter: LanguageAdapter, { type, target, amount }: Request): string {
  const object = adapter.identifier(target);
  const value = amount === null ? '…' : adapter.literal(amount);
  return type === 'write'
    ? `${object}.${adapter.identifier('balance')} = ${value}`
    : `${object}.${adapter.identifier(type)}(${value})`;
}
