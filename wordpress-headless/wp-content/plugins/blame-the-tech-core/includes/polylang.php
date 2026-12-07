<?php
/**
 * Polylang configuration, as a declaration.
 *
 * This file says which post types and taxonomies are translatable and what the
 * plugin's settings should be. It performs no writes: languages and options are
 * database state, and `wp blame ensure-languages` is what reconciles them.
 *
 * Contract: .lessons/appendix/03-content-model-reference.md §1, §2 and §9
 *
 * @package Blame\Core
 */

declare( strict_types=1 );

namespace Blame\Core;

defined( 'ABSPATH' ) || exit;

/**
 * The three course locales. Order is the order Polylang lists them in, which is
 * the order the front-end switcher inherits.
 *
 * `locale` is the WordPress locale, not the URL segment: `de` in a URL, `de_DE`
 * in wp-content/languages. Getting `en_GB` here instead of `en_US` changes date
 * formatting for every English reader, which is why it is pinned rather than
 * chosen in a wizard.
 */
const LANGUAGES = array(
	array('name' => 'English', 'slug' => 'en', 'locale' => 'en_US', 'rtl' => 0, 'flag' => 'us', 'term_group' => 0),
	array('name' => 'Українська', 'slug' => 'uk', 'locale' => 'uk', 'rtl' => 0, 'flag' => 'ua', 'term_group' => 1),
	array('name' => 'Deutsch', 'slug' => 'de', 'locale' => 'de_DE', 'rtl' => 0, 'flag' => 'de', 'term_group' => 2),
);

/** The default language. Every fallback in this project resolves here. */
const DEFAULT_LANGUAGE = 'en';

add_filter('pll_get_post_types', __NAMESPACE__ . '\\translatable_post_types', 10, 2);
add_filter('pll_get_taxonomies', __NAMESPACE__ . '\\translatable_taxonomies', 10, 2);

/**
 * `incident` and `tech_review` are translatable; `attachment` is not.
 *
 * `tech_review` is translatable and deliberately has no translations in the
 * fixture — Lesson 20.2 needs a post type where `where: { language: DE }`
 * correctly returns an empty list.
 *
 * @param array<string, string> $types    post_type => post_type.
 * @param bool                  $is_settings True on Polylang's own settings screen.
 * @return array<string, string>
 */
function translatable_post_types(array $types, bool $is_settings): array {
	unset($is_settings);

	$types['incident'] = 'incident';
	$types['tech_review'] = 'tech_review';

	// Media is shared across languages — Key Concept 7. Removing it here as well
	// as setting media_support => 0 is belt and braces: the option governs the
	// admin UI, this filter governs the code path.
	unset( $types['attachment'] );

	return $types;
}

/**
 * NO taxonomy is translatable in this project. Key Concept 6 argues it and names
 * the two costs: English severity badges on German pages, and a leaderboard that
 * counts a translation as its own incident.
 *
 * @param array<string, string> $taxonomies taxonomy => taxonomy.
 * @param bool                  $is_settings True on Polylang's own settings screen.
 * @return array<string, string>
 */
function translatable_taxonomies(array $taxonomies, bool $is_settings): array {
	unset($is_settings);

	foreach(array('scapegoat', 'severity', 'tech_stack') as $taxonomy) {
		unset($taxonomies[$taxonomy]);
	}

	return $taxonomies;
}

/**
 * The settings `wp blame ensure-languages` enforces.
 *
 * @return array<string, int|string>
 */
function polylang_options(): array {
	return array(
		// 1 = the language is set from the directory name in pretty permalinks.
		// WordPress's own permalinks are never visited by a human here, but the
		// setting is what makes `?lang=` unnecessary and keeps wp-admin's
		// language switcher honest.
		'force_lang' => 1,

		// Keep `/en/` OFF WordPress's own URLs, so every `uri` WPGraphQL returns
		// is the same string Modules 11 and 14 were built against. `/about/`, not
		// `/en/about/`. Change this and `toLocalePath()` produces `/en/en/about`.
		'hide_default' => 1,

		// NO automatic browser redirect. Polylang would otherwise 302 a visitor
		// from `/` to their Accept-Language match, which fights next-intl's
		// proxy (Lesson 20.3) and makes the canonical URL depend on who is
		// asking. One system owns locale detection, and it is the front end.
		'browser' => 0,

		// Shared media — Key Concept 7.
		'media_support' => 0,

		'default_lang' => DEFAULT_LANGUAGE,
	);
}
