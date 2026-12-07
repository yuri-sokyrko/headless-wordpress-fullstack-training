<?php
/**
 * The seeder's final phase: Polylang languages and translation groups.
 *
 * DEV AND CI ONLY, like everything in this directory. Module 24's production
 * image copies wp-content/plugins/blame-the-tech-core and nothing else, so the
 * plugin OFFERS this phase as a filter and this file fills it in. In production
 * nothing listens, the filter returns 0, and the seed output says
 * `translations 0` — which is the truth rather than a silent skip.
 *
 * A translation group is a RELATIONSHIP between posts, so this runs after every
 * post in every language exists. Lesson 20.1 Key Concept 9; appendix 03 §9.
 *
 * @package Blame\Seeder
 */
declare( strict_types=1 );

namespace Blame\Seeder;

use WP_CLI;

defined( 'ABSPATH' ) || exit;

/** German titles for headlines 1-10, in SEED_HEADLINES order. */
const TITLES_DE = array(
	'Am Freitag deployt',
	'Das Zertifikat ist abgelaufen',
	'Jemand hat den falschen Schlüssel rotiert',
	'Der Cronjob lief zweimal',
	'Ein Regex hat die Nutzdaten gefressen',
	'Der Cache wurde nie invalidiert',
	'DNS-Propagierung ins Nirgendwo',
	'Die Migration lief rückwärts',
	'Autoskalierung skalierte auf null',
	'Eine Schaltsekunde im Logdatei-Parser',
);

/** Ukrainian titles for headlines 1-5. */
const TITLES_UK = array(
	'Розгортання перед вихідними',
	'Сертифікат прострочено',
	'Хтось змінив не той ключ',
	'Завдання cron виконалося двічі',
	'Регулярний вираз знищив дані',
);

/** slug => [ locale => [ slug, title ] ] for the three pages. */
const PAGES = array(
	'home'  => array(
		'de' => array( 'startseite', 'Blame The Tech' ),
		'uk' => array( 'holovna', 'Blame The Tech' ),
	),
	'about' => array(
		'de' => array( 'ueber-uns', 'Über uns' ),
		'uk' => array( 'pro-nas', 'Про нас' ),
	),
	'hobt'  => array(
		'de' => array( 'hobt-de', 'HOBT' ),
		'uk' => array( 'hobt-uk', 'HOBT' ),
	),
);

/** slug => [ locale => [ slug, title ] ] for the two translated blog posts. */
const POSTS = array(
	'blog-01' => array( 'de' => array( 'blog-01-de', 'Die Technik beschuldigen, Teil 1' ) ),
	'blog-02' => array( 'de' => array( 'blog-02-de', 'Die Technik beschuldigen, Teil 2' ) ),
);

/** How many incidents get each language. Step 4's matrix, as two integers. */
const INCIDENTS_DE = 10;
const INCIDENTS_UK = 5;

/**
 * Meta keys never copied to a translation.
 *
 * Everything else IS copied, deliberately: `_wp_page_template` (without which
 * the German HOBT page does not match the SCF location rule and `hobtPromo`
 * resolves to null), `_thumbnail_id` (media is shared, so the same attachment id
 * is correct in every language), and every SCF field including the repeater rows.
 */
const META_DENYLIST = array( '_edit_lock', '_edit_last', '_pll_strings_translations' );

/**
 * Resolve a seeded post by slug, or fail.
 */
function by_slug( string $slug, string $post_type ): \WP_Post {
	$post = get_page_by_path( $slug, OBJECT, $post_type );

	if ( ! $post instanceof \WP_Post ) {
		WP_CLI::error( sprintf( 'No %s with slug %s. Run the content phases before this one.', $post_type, $slug ) );
	}

	return $post;
}

/**
 * Create or update one translation of a seeded post, copying meta and terms.
 *
 * @return int The translation's post id.
 */
function clone_for_language( \WP_Post $source, string $language, string $slug, string $title ): int {
	$id = \Blame\Core\CLI\upsert_post(
		array(
			'post_type'    => $source->post_type,
			'post_name'    => $slug,
			'post_title'   => $title,
			'post_status'  => $source->post_status,
			'post_author'  => (int) $source->post_author,
			// The SAME dates as the original, not today's. Rule 2 from Lesson
			// 04.5 applies to a translation exactly as it does to an original.
			'post_date'    => $source->post_date,
			'post_date_gmt' => $source->post_date_gmt,
			// Block markup carried over verbatim, so the German page renders the
			// same block tree. Lesson 20.4 sweeps the block COMPONENTS for
			// hard-coded English; the block DATA is fine.
			'post_content' => $source->post_content,
			'post_excerpt' => $source->post_excerpt,
		)
	);

	foreach ( get_post_meta( $id ) as $key => $ignored ) {
		if ( ! in_array( $key, META_DENYLIST, true ) ) {
			delete_post_meta( $id, $key );
		}
	}

	foreach ( get_post_meta( $source->ID ) as $key => $values ) {
		if ( in_array( $key, META_DENYLIST, true ) ) {
			continue;
		}

		foreach ( (array) $values as $value ) {
			// maybe_unserialize: get_post_meta() without a key returns raw column
			// values, so a serialized array would be stored twice-serialized.
			add_post_meta( $id, $key, maybe_unserialize( $value ) );
		}
	}

	// Taxonomies are NOT translated (Key Concept 6), so the translation points at
	// the same terms. Copy the assignment rather than re-deriving it, or the
	// German incident and its English original could drift apart.
	foreach ( array( 'scapegoat', 'severity', 'tech_stack' ) as $taxonomy ) {
		$terms = wp_get_object_terms( $source->ID, $taxonomy, array( 'fields' => 'ids' ) );

		if ( ! is_wp_error( $terms ) ) {
			wp_set_object_terms( $id, $terms, $taxonomy );
		}
	}

	// upsert_post() re-stamps SEED_MARKER, so `wp blame reset` removes
	// translations along with originals.
	pll_set_post_language( $id, $language );

	return $id;
}

/**
 * Assign `en` to every seeded post that has no language yet, then build and link
 * every translation group.
 *
 * @param int $ignored The filter's default. Present so the signature matches.
 * @return int Number of translations written.
 */

function seed_translations( int $ignored ): int {
	unset( $ignored );

	if ( ! function_exists( 'pll_set_post_language' ) || array() === pll_languages_list() ) {
		WP_CLI::error(
			'Polylang has no languages, so translation groups cannot be linked. '
			. 'Run `wp blame ensure-languages` first — Lesson 20.1 Step 3.'
		);
	}

	// PHASE A — every seeded post is English until told otherwise. Idempotent:
	// pll_get_post_language() returns false only for an unassigned post.
	$originals = get_posts(
		array(
			'post_type'      => array( 'incident', 'tech_review', 'post', 'page' ),
			'post_status'    => 'any',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'orderby'        => 'ID',
			'order'          => 'ASC',
			'meta_key'       => \Blame\Core\CLI\SEED_MARKER,
			'lang'           => '',
		)
	);

	foreach ( $originals as $id ) {
		if ( false === pll_get_post_language( (int) $id ) ) {
			pll_set_post_language( (int) $id, 'en' );
		}
	}

	$written = 0;

	// PHASE B — pages.
	foreach ( PAGES as $en_slug => $translations ) {
		$source = by_slug( (string) $en_slug, 'page' );
		$group  = array( 'en' => (int) $source->ID );

		foreach ( $translations as $language => $spec ) {
			$group[ (string) $language ] = clone_for_language(
				$source,
				(string) $language,
				(string) $spec[0],
				(string) $spec[1]
			);
			++$written;
		}

		pll_save_post_translations( $group );
	}

	// PHASE C — the two translated blog posts.
	foreach ( POSTS as $en_slug => $translations ) {
		$source = by_slug( (string) $en_slug, 'post' );
		$group  = array( 'en' => (int) $source->ID );

		foreach ( $translations as $language => $spec ) {
			$group[ (string) $language ] = clone_for_language(
				$source,
				(string) $language,
				(string) $spec[0],
				(string) $spec[1]
			);
			++$written;
		}

		pll_save_post_translations( $group );
	}

	// PHASE D — incidents. The matrix as a loop: 1-10 German, 1-5 Ukrainian.
	for ( $i = 1; $i <= INCIDENTS_DE; $i++ ) {
		$source = by_slug( sprintf( 'incident-%02d', $i ), 'incident' );
		$group  = array( 'en' => (int) $source->ID );

		// The `(#N)` suffix survives translation, so the same incident is
		// recognisable in all three locales — and Lesson 12.3's assertion on
		// `A leap second in the log parser (#40)` keeps its shape.
		$group['de'] = clone_for_language(
			$source,
			'de',
			sprintf( 'incident-%02d-de', $i ),
			sprintf( '%s (#%d)', TITLES_DE[ $i - 1 ], $i )
		);
		++$written;

		if ( $i <= INCIDENTS_UK ) {
			$group['uk'] = clone_for_language(
				$source,
				'uk',
				sprintf( 'відмова-%02d', $i ),
				sprintf( '%s (#%d)', TITLES_UK[ $i - 1 ], $i )
			);
			++$written;
		}

		// ONE call per group, with EVERY language in it. Passing a partial map
		// does not add to a group — it replaces the group with the partial one.
		pll_save_post_translations( $group );
	}

	return $written;
}

add_filter( 'btt_seed_translations', __NAMESPACE__ . '\\seed_translations' );
