'use client';
// Two controlled selects and a clear button. Fully CONTROLLED: this component
// holds no state at all. In this lesson the state lives in the harness App,
// which is uncomfortable by design — Lesson 08.5 pays that discomfort off.
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { useT } from 'next-i18next/client';

import { VisuallyHidden } from '@/components/ui/visually-hidden';
import type { SeverityLevel } from '@/types/content';
import { SEVERITY_LABEL, isSeverityLevel } from '@/types/content';

import { SCAPEGOAT_TERMS } from './fixtures';

/** The closed severity set, plus one sentinel meaning "do not filter". */
export type SeverityFilter = SeverityLevel | 'all';

/**
 * `scapegoat` is a FREE-FORM taxonomy (appendix 03 §2), so its slug is `string`
 * and there is no union to be had. The types mirror the content model exactly:
 * closed set becomes a union, open set stays a string. That asymmetry is the
 * model showing through, not sloppiness.
 */
export type ScapegoatFilter = string;

/** Narrow a <select> value back into the union. A real check, never an `as` cast. */
export function isSeverityFilter(value: string): value is SeverityFilter {
  return value === 'all' || isSeverityLevel(value);
}

// Derived from SEVERITY_LABEL, which is a Record over SeverityLevel (Lesson 07.4).
// Add a fifth severity term to the union and SEVERITY_LABEL stops compiling until
// you give it a row — at which point this option list picks the term up with no
// edit here. Object.keys() is typed string[], and the guard is what restores the
// union without a cast.
const SEVERITY_OPTIONS: readonly SeverityLevel[] =
  Object.keys(SEVERITY_LABEL).filter(isSeverityLevel);

type IncidentFiltersProps = {
  readonly severity: SeverityFilter;
  readonly scapegoat: ScapegoatFilter;
  readonly resultCount: number;
  readonly onSeverityChange: (next: SeverityFilter) => void;
  readonly onScapegoatChange: (next: ScapegoatFilter) => void;
  readonly onClear: () => void;
};

export function IncidentFilters({
  severity,
  scapegoat,
  resultCount,
  onSeverityChange,
  onScapegoatChange,
  onClear,
}: IncidentFiltersProps) {
  const { t } = useT('incidents');

  // Lesson 08.3 hard-coded `id="filter-severity"`. Nothing renders two of these
  // on one page today, which makes it latent rather than broken — and latent is
  // exactly where /hobt's duplicate ids were before 16.3 rendered LeadForm
  // twice. Lesson 16.1 §7.
  const ids = useId();

  // The announcement, and NOT the visible count. Empty on the server and until
  // the first change after mount, because (a) some AT only announces mutations
  // to a region it was already observing — 16.1 §7 makes this argument about
  // role="alert" and it is the same argument — and (b) announcing "40 incidents
  // found" on page load is noise the user did not ask for.
  const [announcement, setAnnouncement] = useState('');
  // The values the last effect run saw. A `mounted` boolean is not enough: React
  // Strict Mode runs the mount effect twice with refs preserved, so the second
  // run would announce on load. Comparing values survives that.
  const seen = useRef<string | null>(null);

  useEffect(() => {
    const key = `${severity}|${scapegoat}|${resultCount}`;
    const previous = seen.current;
    seen.current = key;

    if (previous === null || previous === key) return;

    setAnnouncement(t('resultCount', { count: resultCount }));
  }, [severity, scapegoat, resultCount, t]);

  function handleSeverity(event: ChangeEvent<HTMLSelectElement>): void {
    // event.target.value is `string`, and it is a string even though every
    // <option> below carries a SeverityLevel — the DOM knows nothing about your
    // union. Narrow it with the guard. Do NOT write `as SeverityFilter`: that
    // would be a claim, and a claim is exactly what you cannot make about a
    // value that arrived from the browser.
    const value = event.target.value;
    if (isSeverityFilter(value)) {
      onSeverityChange(value);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      {/* The heading outline entry Lesson 11.4 Step 6 asked for. Hidden, because
          the design has no room for it and the outline still needs an h2 between
          the page's h1 and the card titles. */}
      <VisuallyHidden asChild>
        <h2>{t('filters')}</h2>
      </VisuallyHidden>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${ids}-severity`} className="text-sm font-medium">
          {t('severity')}
        </label>
        <select
          id={`${ids}-severity`}
          value={severity}
          onChange={handleSeverity}
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
        >
          <option value="all">{t('allSeverity')}</option>
          {SEVERITY_OPTIONS.map((slug) => (
            <option key={slug} value={slug}>
              {SEVERITY_LABEL[slug]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${ids}-scapegoat`} className="text-sm font-medium">
          {t('scapegoat')}
        </label>
        <select
          id={`${ids}-scapegoat`}
          value={scapegoat}
          onChange={(event) => onScapegoatChange(event.target.value)}
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
        >
          <option value="all">{t('anyScapegoat')}</option>
          {SCAPEGOAT_TERMS.map((term) => (
            <option key={term.slug} value={term.slug}>
              {term.name}
            </option>
          ))}
        </select>
      </div>

      {/* ALWAYS RENDERED, never conditional on a filter being set. A button that
          unmounts when it becomes irrelevant takes the user's focus with it —
          which is Key Concept 3's fourth row, in miniature. `h-9` is 36px and
          clears SC 2.5.8 without the Spacing exception (Lesson 22.1 §7). */}
      <button
        type="button"
        onClick={onClear}
        className="focus-visible:ring-ring h-9 rounded-md px-3 text-sm underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
      >
        {t('clear')}
      </button>

      {/* The one region announcing the COUNT. `role="status"` rather than the
          longhand aria-live/aria-atomic pair: it means exactly the same thing to
          assistive technology, and it is addressable by getByRole('status'),
          which is what lets Lesson 22.4's regression test assert on it without
          a CSS attribute selector (§6). */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
