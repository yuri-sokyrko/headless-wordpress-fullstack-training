// Bound ONCE, at module scope: each createServerI18next() call owns its own
// i18next instance, so a second call would load every catalogue twice.
// Every layout, page and generateMetadata imports from HERE, which is why there
// is no initialisation order to get right.
import 'server-only';

import { createServerI18next } from 'next-i18next/server';

import { i18nConfig } from '@/lib/i18n/config';

export const { getT, getResources, generateI18nStaticParams } = createServerI18next(i18nConfig);
