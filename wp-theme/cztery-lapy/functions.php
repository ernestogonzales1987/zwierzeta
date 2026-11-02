<?php
/**
 * Funkcje motywu Cztery Łapy.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once get_template_directory() . '/inc/cpt.php';
require_once get_template_directory() . '/inc/forms.php';
require_once get_template_directory() . '/inc/admin-orders.php';
require_once get_template_directory() . '/inc/seed.php';
require_once get_template_directory() . '/inc/translations.php';

/* -------------------------------------------------------------------------
 * Ustawienia globalne (adres, telefon, e-mail)
 * ---------------------------------------------------------------------- */

/**
 * Zwraca dane kontaktowe przychodni. Edycja: Kokpit → Ustawienia → Ogólne
 * (adres e-mail), a poniższe stałe w razie potrzeby tu w pliku.
 */
function cl_contact() {
	return array(
		'phone'      => '+48326457655',
		'phone_hr'   => '32 645 76 55',
		'email'      => get_option( 'cl_clinic_email', get_option( 'admin_email' ) ),
		'street'     => 'ul. Mieszka I 9c',
		'city'       => '32-500 Chrzanów',
		'maps_query' => 'Cztery Łapy przychodnia weterynaryjna, ul. Mieszka I 9c, 32-500 Chrzanów',
		'maps_place' => 'przychodnia weterynaryjna cztery lapy chrzanow',
	);
}

/* -------------------------------------------------------------------------
 * Język PL / EN (ciasteczko, bez dodatkowych wtyczek)
 * ---------------------------------------------------------------------- */

function cl_lang() {
	$lang = isset( $_COOKIE['cl_lang'] ) ? sanitize_text_field( wp_unslash( $_COOKIE['cl_lang'] ) ) : 'pl';
	return 'en' === $lang ? 'en' : 'pl';
}

/**
 * Pobiera tłumaczenie klucza z inc/translations.php, np. cl_t( 'hero.tagline' ).
 */
function cl_t( $key ) {
	$all   = cl_translations();
	$lang  = cl_lang();
	$parts = explode( '.', $key );
	$val   = isset( $all[ $lang ] ) ? $all[ $lang ] : array();
	foreach ( $parts as $p ) {
		if ( ! is_array( $val ) || ! isset( $val[ $p ] ) ) {
			return $key;
		}
		$val = $val[ $p ];
	}
	return $val;
}

function cl_esc_t( $key ) {
	return esc_html( cl_t( $key ) );
}

/* -------------------------------------------------------------------------
 * Skrypty i style
 * ---------------------------------------------------------------------- */

function cl_enqueue_assets() {
	$theme_version = wp_get_theme()->get( 'Version' );

	// Tailwind z CDN (tryb JIT) — najprostsza konfiguracja, zero procesu budowania.
	wp_enqueue_script( 'cl-tailwind', 'https://cdn.tailwindcss.com', array(), null, false ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
	wp_add_inline_script(
		'cl-tailwind',
		'tailwind.config = {
			theme: {
				extend: {
					fontFamily: {
						display: ["Oswald", "sans-serif"],
						sans: ["Inter", "sans-serif"],
						mono: ["IBM Plex Mono", "monospace"],
					},
				},
			},
		};'
	);

	wp_enqueue_style(
		'cl-fonts',
		'https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Inter:wght@400;600;700&family=IBM+Plex+Mono:wght@400;600;700&display=swap',
		array(),
		null
	);
	wp_enqueue_style( 'cl-style', get_stylesheet_uri(), array( 'cl-fonts' ), $theme_version );
	wp_enqueue_style( 'cl-theme', get_template_directory_uri() . '/assets/css/theme.css', array( 'cl-style' ), $theme_version );
	wp_enqueue_script( 'cl-theme', get_template_directory_uri() . '/assets/js/theme.js', array(), $theme_version, true );

	wp_localize_script(
		'cl-theme',
		'clData',
		array(
			'ajaxUrl' => admin_url( 'admin-ajax.php' ),
			'nonce'   => wp_create_nonce( 'cl_forms' ),
			'lang'    => cl_lang(),
			'i18n'    => array(
				'photoSuccessTitle' => cl_t( 'photoForm.successTitle' ),
				'photoSuccessText'  => cl_t( 'photoForm.successText' ),
				'photoError'        => cl_t( 'photoForm.error' ),
				'medSuccessTitle'   => cl_t( 'medForm.successTitle' ),
				'medSuccessText'    => cl_t( 'medForm.successText' ),
				'medError'          => cl_t( 'medForm.error' ),
				'medEmpty'          => 'en' === cl_lang()
					? 'Add at least one medication — click a suggestion or type your own and press "Add".'
					: 'Dodaj przynajmniej jeden lek — kliknij proponowany lek albo wpisz własny i kliknij „Dodaj".',
				'sending'           => cl_t( 'photoForm.sending' ),
				'phone'             => cl_contact()['phone_hr'],
				'photoTooBig'       => 'en' === cl_lang()
					? 'The photo is too large (max 15 MB). Resize it or take a screenshot.'
					: 'Zdjęcie jest za duże (maks. 15 MB). Zmniejsz je albo zrób screena.',
				'photoWrongType'    => 'en' === cl_lang()
					? 'Only photos are allowed (JPG, PNG, WEBP, HEIC).'
					: 'Dozwolone są tylko zdjęcia (JPG, PNG, WEBP, HEIC).',
			),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'cl_enqueue_assets' );

/* -------------------------------------------------------------------------
 * Ustawienia motywu
 * ---------------------------------------------------------------------- */

function cl_after_setup_theme() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
}
add_action( 'after_setup_theme', 'cl_after_setup_theme' );

/**
 * Strony statyczne po aktywacji motywu (Strona główna, Poradnik, Zamów leki)
 * + flush reguł + treści startowe (cennik, zespół, baza zatruć).
 */
function cl_theme_activation() {
	$pages = array(
		'strona-glowna' => array( 'Strona główna', 'front-page' ),
		'poradnik'      => array( 'Poradnik', 'poradnik' ),
		'leki'          => array( 'Zamów leki', 'leki' ),
	);
	foreach ( $pages as $slug => $data ) {
		$existing = get_page_by_path( $slug );
		if ( ! $existing ) {
			$page_id = wp_insert_post(
				array(
					'post_title'  => $data[0],
					'post_name'   => $slug,
					'post_status' => 'publish',
					'post_type'   => 'page',
				)
			);
			if ( $page_id && ! is_wp_error( $page_id ) ) {
				update_post_meta( $page_id, '_wp_page_template', 'page-' . $data[1] . '.php' );
			}
		}
	}
	$front = get_page_by_path( 'strona-glowna' );
	if ( $front ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $front->ID );
	}
	flush_rewrite_rules();
	cl_seed_content();
}
add_action( 'after_switch_theme', 'cl_theme_activation' );
