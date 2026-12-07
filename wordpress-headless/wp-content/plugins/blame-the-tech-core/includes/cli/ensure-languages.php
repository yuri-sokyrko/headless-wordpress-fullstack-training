<?php
/**
 * `wp blame ensure-languages` — make the database match includes/polylang.php.
 *
 * IDEMPOTENT BY CONTRACT. Module 24's Fly.io release_command runs this on every
 * deploy, including the hundred deploys after the languages already exist, so it
 * creates what is missing and touches nothing that is present.
 *
 * @package Blame\Core
 */

declare( strict_types=1 );

namespace Blame\Core\CLI;

use WP_CLI;

use const Blame\Core\DEFAULT_LANGUAGE;
use const Blame\Core\LANGUAGES;

defined( 'ABSPATH' ) || exit;

/*
 * The second lock from Lesson 04.4: `WP_CLI::add_command()` on a web request is a
 * fatal error on every URL, wp-admin included.
 */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	return;
}

/*
 * Polylang only builds its global $polylang (and so PLL()->model) when it has a
 * context class. With zero languages and a non-admin request such as WP-CLI it
 * picks none, which is exactly the state this command exists to fix.
 */
add_filter(
	'pll_context',
	static fn ( $class ) => '' === $class ? 'PLL_Admin' : $class
);
add_filter(
	'pll_model',
	static fn ( $class ) => 'PLL_Admin_Model'
);

/**
 * Create every configured language that does not exist, then apply the options.
 *
 * @param string[]             $args       Positional arguments (none).
 * @param array<string, mixed> $assoc_args Associative arguments.
 */
function ensure_languages( array $args, array $assoc_args ): void {
	unset( $args );

	$dry_run = (bool) \WP_CLI\Utils\get_flag_value( $assoc_args, 'dry-run', false );

	// FAIL LOUDLY. A language bootstrap that cannot fail is one you cannot trust,
	// and this is the exit code Module 24's release_command reads to stop a deploy.
	if ( ! function_exists( 'PLL' ) || ! function_exists( 'pll_languages_list' ) ) {
		WP_CLI::error( 'Polylang is not active, so there is nothing to configure. Run `wp plugin activate polylang`.' );
	}

	$pll = PLL();

	if ( ! isset( $pll->model ) || ! is_callable( array( $pll->model, 'add_language' ) ) ) {
		WP_CLI::error( 'Polylang is active but its model is unavailable. This build of Polylang needs a different bootstrap.' );
	}

	$existing = pll_languages_list( array( 'fields' => 'slug' ) );
	$created  = 0;

	foreach ( LANGUAGES as $language ) {
		$slug = (string) $language['slug'];

		if ( in_array( $slug, $existing, true ) ) {
			// Report a mismatch; do NOT correct it. Changing a language's locale
			// re-keys every translation group attached to it, which is a content
			// migration and not something a deploy hook may decide to do.
			$current = $pll->model->get_language( $slug );

			if ( $current instanceof \PLL_Language && $current->locale !== $language['locale'] ) {
				WP_CLI::warning(
					sprintf(
						'%s exists with locale %s, but polylang.php declares %s. Left alone — fix it deliberately.',
						$slug,
						$current->locale,
						(string) $language['locale']
					)
				);
			}

			continue;
		}

		if ( $dry_run ) {
			WP_CLI::log( sprintf( 'would create: %s (%s)', $slug, (string) $language['locale'] ) );
			++$created;

			continue;
		}

		$result = $pll->model->add_language( $language );

		if ( is_wp_error( $result ) ) {
			WP_CLI::error( sprintf( 'Could not create %s: %s', $slug, $result->get_error_message() ) );
		}

		WP_CLI::log( sprintf( 'created: %s (%s)', $slug, (string) $language['locale'] ) );
		++$created;
	}

	if ( ! $dry_run ) {
		// add_language() writes terms; the in-memory list is now stale, and the
		// options write below reads it.
		$pll->model->clean_languages_cache();

		$options = get_option( 'polylang' );
		$options = is_array( $options ) ? $options : array();
		$desired = \Blame\Core\polylang_options();

		// Merge over, never replace: Polylang's option array carries state this
		// file has no opinion about, including the taxonomy sync settings and the
		// internal version number it uses for its own upgrade routines.
		$merged = array_merge( $options, $desired );

		if ( $merged !== $options ) {
			update_option( 'polylang', $merged );
			WP_CLI::log( 'options: updated ' . implode( ', ', array_keys( $desired ) ) );
		}
	}

	if ( 0 === $created ) {
		WP_CLI::success( sprintf( 'All %d languages already exist. Nothing to do.', count( LANGUAGES ) ) );

		return;
	}

	WP_CLI::success( sprintf( '%d language(s) %s.', $created, $dry_run ? 'pending' : 'created' ) );
}

/**
 * Registered from the hook, not at load time.
 *
 * `blame` is created at the bottom of blame-command.php, and require order is
 * not something this file should depend on. Lesson 12.4 §6 uses the same hook to
 * attach `blame fixture` from an mu-plugin.
 */
WP_CLI::add_hook(
	'after_add_command:blame',
	static function (): void {
		WP_CLI::add_command(
			'blame ensure-languages',
			__NAMESPACE__ . '\\ensure_languages',
			array(
				'shortdesc' => 'Create the configured Polylang languages if they are missing. Idempotent.',
				'when'      => 'after_wp_load',
				'synopsis'  => array(
					array(
						'type'        => 'flag',
						'name'        => 'dry-run',
						'description' => 'List what would be created and change nothing.',
						'optional'    => true,
					),
				),
			)
		);
	}
);
