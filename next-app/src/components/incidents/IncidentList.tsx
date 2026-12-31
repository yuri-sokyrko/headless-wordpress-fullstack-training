// Reads its filters from context instead of being handed them by two ancestors.
// The `incidents` prop stays : the DATA is genuinely the caller's business, and //not-a-cache-tag: comment
// Lesson 09.3 swaps that one prop from fixtures to a live WPGraphQL query.
import type { IncidentCardFieldsFragment } from '@/gql/graphql';
import { useT } from 'next-i18next/client';

import { IncidentCard } from './IncidentCard';
import { useIncidentFilters } from './IncidentFilterProvider';
import type { ScapegoatFilter, SeverityFilter } from './IncidentFilters';
import { useDebouncedValue } from './useDebouncedValue';

type IncidentListProps = {
  readonly incidents: readonly IncidentCardFieldsFragment[];
};

/** Pure, exported for Module 12, and outside the component because it closes over nothing. */
export function matchesFilters(
  incident: IncidentCardFieldsFragment,
  severity: SeverityFilter,
  scapegoat: ScapegoatFilter,
  query: string
): boolean {
  const bySeverity =
    severity === 'all' ||
    (incident.severities?.nodes.some((term) => term.slug === severity) ?? false);
  const byScapegoat =
    scapegoat === 'all' ||
    (incident.scapegoats?.nodes.some((term) => term.slug === scapegoat) ?? false);
  const needle = query.trim().toLowerCase();
  const byQuery = needle === '' || (incident.title ?? '').toLowerCase().includes(needle);

  return bySeverity && byScapegoat && byQuery;
}

export function IncidentList({ incidents }: IncidentListProps) {
  const { t } = useT('incidents');
  const { severity, scapegoat, query } = useIncidentFilters();

  // The debounce lives HERE, in the component that pays for the work, rather
  // than in the provider. State colocation applied to a derived value: the
  // input's job is to feel instant, and re-filtering is this component's cost
  // to manage. Lesson 08.4 had it in the harness because there was nowhere
  // better; there is now.
  const debouncedQuery = useDebouncedValue(query, 250);

  const visible = incidents.filter((incident) =>
    matchesFilters(incident, severity, scapegoat, debouncedQuery)
  );

  // Nothing to show, whether the source is empty or the filters excluded everything.
  if (visible.length === 0) {
    return <p>{t('empty')}</p>;
  }

  return (
    <>
      {/* Plain text: the single live region is the sr-only one in IncidentFilters. */}
      <p>{t('resultCount', { count: visible.length })}</p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
        {visible.map((incident) => (
          <li key={incident.slug}>
            <IncidentCard incident={incident} />
          </li>
        ))}
      </ul>
    </>
  );
}
