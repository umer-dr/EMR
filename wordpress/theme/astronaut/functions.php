<?php
/**
 * Astronaut theme functions.
 *
 * @package Astronaut
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'after_setup_theme',
	static function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'editor-styles' );
		register_nav_menus(
			array(
				'primary' => __( 'Primary Menu', 'astronaut' ),
			)
		);
	}
);

add_action(
	'wp_enqueue_scripts',
	static function () {
		wp_enqueue_style( 'astronaut-style', get_stylesheet_uri(), array(), '1.0.0' );
	}
);
