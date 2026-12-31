// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createInstance } from 'i18next';
import type { ReactNode } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { IncidentBrowser } from '@/components/incidents/IncidentBrowser';
import { INCIDENTS } from '@/components/incidents/fixtures';
import { IncidentFilterProvider } from '@/components/incidents/IncidentFilterProvider';
import { IncidentFilters } from '@/components/incidents/IncidentFilters';

// RTL's auto-cleanup needs a GLOBAL afterEach, and `globals: true` is off
// (Lesson 12.2 §2). Register it explicitly, per file.
afterEach(cleanup);

// Only the namespaces the subjects read, with literal values. Key Concept 10
// argues for declaring these rather than importing src/messages/en.json: a
// duplicated literal is what lets this test fail when somebody "improves" a label.
// i18next syntax, not ICU: `{{count}}` and one key per plural category.
const incidents = {
  empty: 'No incidents match these filters. Somebody, somewhere, is relieved.',
  resultCount_zero: 'No incidents match these filters',
  resultCount_one: '{{count}} incident found',
  resultCount_other: '{{count}} incidents found',
  searchTitles: 'Search incidents',
  clearSearch: 'Clear search',
  severity: 'Severity',
  scapegoat: 'Scapegoat',
  clear: 'Clear filters',
};

// A fresh instance per render: no shared state between tests, and nothing is
// fetched — `resources` is inline, so initialisation completes synchronously.
function withIntl(children: ReactNode) {
  const i18n = createInstance();
  void i18n.use(initReactI18next).init({
    lng: 'en',
    resources: { en: { incidents } },
    interpolation: { escapeValue: false },
  });
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

describe('IncidentFilters — controlled, so the spies are the assertions', () => {
  function renderFilters() {
    const onSeverityChange = vi.fn();
    const onScapegoatChange = vi.fn();
    const onClear = vi.fn();

    render(
      withIntl(
        <IncidentFilters
          severity="all"
          scapegoat="all"
          onSeverityChange={onSeverityChange}
          onScapegoatChange={onScapegoatChange}
          onClear={onClear}
          resultCount={0}
        />
      )
    );

    return { onSeverityChange, onScapegoatChange, onClear, user: userEvent.setup() };
  }

  it('exposes both filters as comboboxes with accessible names', () => {
    renderFilters();

    // A native <select> is role `combobox`. Getting that wrong is the most common
    // first mistake in this file, and `getByRole('select')` does not exist.
    expect(screen.getByRole('combobox', { name: 'Severity' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Scapegoat' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });

  it('reports the SLUG, not the label, when a severity is chosen', async () => {
    const { onSeverityChange, user } = renderFilters();

    // The option VALUES are term slugs (appendix 03 §2). The visible text is a
    // label that Module 20 may translate; the value is a contract with WordPress
    // and is never translated. Selecting by value is therefore the stable form.
    await user.selectOptions(screen.getByRole('combobox', { name: 'Severity' }), 's1-catastrophic');

    expect(onSeverityChange).toHaveBeenCalledTimes(1);
    expect(onSeverityChange).toHaveBeenCalledWith('s1-catastrophic');
  });

  it('is operable with the keyboard alone', async () => {
    const { onClear, user } = renderFilters();

    await user.tab();
    expect(screen.getByRole('combobox', { name: 'Severity' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('combobox', { name: 'Scapegoat' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toHaveFocus();

    // Enter on a focused button is a click. `fireEvent` cannot express this at
    // all, which is the whole of Key Concept 3.
    await user.keyboard('{Enter}');
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('NEGATIVE: no control is still labelled with the pre-i18n string', () => {
    renderFilters();

    // Lesson 08.3 wrote <label>Blamed on</label>; Lesson 20.3 Step 7 moved every
    // control label into src/messages/. If this query finds something, the
    // component still hard-codes English and the catalogue is decoration.
    expect(screen.queryByRole('combobox', { name: 'Blamed on' })).toBeNull();
  });
});

describe('the incident island — provider, filters, search and list together', () => {
  function renderIsland() {
    // shouldAdvanceTime: RTL's async wrapper waits on a real setTimeout(0) and only
    // advances fake timers when it detects Jest, so under Vitest it hangs forever.
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const user = userEvent.setup({
      // `delay: null` skips user-event's own setTimeout between actions, which
      // fake timers would otherwise leave pending forever (RTL's jest-only
      // fake-timer detection does not recognise Vitest's).
      delay: null,
      advanceTimers: vi.advanceTimersByTime.bind(vi),
    });

    render(
      withIntl(
        <IncidentFilterProvider>
          <IncidentBrowser incidents={INCIDENTS} />
        </IncidentFilterProvider>
      )
    );

    return { user };
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  it('announces the result count in the one live region, only after a change', async () => {
    const { user } = renderIsland();

    // role="status" implies aria-live="polite", so it is strictly LESS markup than
    // a bare aria-live — and it is the only form a test can query by role.
    // Lesson 11.4's standing rule ("could a native element or role have done
    // this?") points the same way. If this fails with "unable to find role
    // status", the region is a bare <p aria-live>: add role="status" to it.
    // Exactly one region, and EMPTY on arrival: announcing on page load is noise
    // the user did not ask for (e2e/a11y.spec.ts asserts the same in a browser).
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Severity' }), 's1-catastrophic');

    expect(screen.getByRole('status')).toHaveTextContent('10 incidents found');
  });

  it('filters to ten of the forty incidents per severity', async () => {
    const { user } = renderIsland();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Severity' }), 's1-catastrophic');

    // The seeder assigns severities with $i % 4 and the fixture expansion mirrors
    // it, so ten per severity is an invariant of both — the same number Lesson
    // 12.2 asserts against `matchesFilters` directly.
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getByRole('status')).toHaveTextContent('10 incidents found');
  });

  it('NEGATIVE: the search does not filter until the debounce elapses', async () => {
    const { user } = renderIsland();

    await user.type(
      screen.getByRole('searchbox', { name: 'Search incidents' }),
      'nothing-matches-this'
    );

    // 250 ms have NOT passed. The list is unchanged, and asserting that is what
    // proves useDebouncedValue is wired at all — a broken debounce filters
    // immediately and every other test in this file still passes.
    expect(screen.queryByText(/Somebody, somewhere, is relieved/)).toBeNull();
  });

  it('shows the empty state once the debounce elapses', async () => {
    const { user } = renderIsland();

    await user.type(
      screen.getByRole('searchbox', { name: 'Search incidents' }),
      'nothing-matches-this'
    );

    await vi.advanceTimersByTimeAsync(300);

    expect(screen.getByText(/Somebody, somewhere, is relieved/)).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
