/**
 * Small, dictionary-free helpers for the AI Visibility copy. Kept apart from
 * lib/i18n/visibility-content.ts so client components can use them without
 * shipping both dictionaries to the browser: they receive their copy through
 * props and only import these functions.
 */

import { createElement, Fragment, type ReactNode } from "react";

/** One, few, many: "pytanie, pytania, pytań". English passes [singular, plural, plural]. */
export type PluralForms = readonly [one: string, few: string, many: string];

/**
 * Picks the form for n. The Polish rule (1; 2-4 but not 12-14; the rest)
 * also gives the right English result when few and many are the same word.
 */
export function plural(n: number, forms: PluralForms): string {
  if (n === 1) return forms[0];
  const tens = n % 10;
  const hundreds = n % 100;
  if (tens >= 2 && tens <= 4 && (hundreds < 12 || hundreds > 14)) return forms[1];
  return forms[2];
}

/** Replaces {name} in a template with vars.name. Unknown names stay as they are. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

/**
 * Like fill, but the values may be elements: "{k} of {n} answers" with each
 * number in its own styled span. Returns a fragment.
 */
export function rich(template: string, values: Record<string, ReactNode>): ReactNode {
  const parts = template.split(/\{(\w+)\}/);
  return createElement(
    Fragment,
    null,
    ...parts.map((part, index) => (index % 2 === 1 ? (part in values ? values[part] : `{${part}}`) : part)),
  );
}
