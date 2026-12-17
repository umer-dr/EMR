<?php
/**
 * Plugin Name: Astronaut Portfolio Manager
 * Description: Portfolio CPT, categories, galleries, technology tags, case studies, shortcodes, Gutenberg block, REST API.
 * Version: 1.0.0
 * Author: Astronaut Solutions
 * Author URI: https://astronautsolutions.com
 * Requires at least: 6.4
 * Requires PHP: 8.2
 * Text Domain: astronaut-portfolio-manager
 * License: GPLv2 or later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASTRONAUT_PORTFOLIO_MANAGER_VERSION', '1.0.0' );
define( 'ASTRONAUT_PORTFOLIO_MANAGER_FILE', __FILE__ );
define( 'ASTRONAUT_PORTFOLIO_MANAGER_PATH', plugin_dir_path( __FILE__ ) );
define( 'ASTRONAUT_PORTFOLIO_MANAGER_URL', plugin_dir_url( __FILE__ ) );

require_once ASTRONAUT_PORTFOLIO_MANAGER_PATH . 'includes/class-plugin.php';

register_activation_hook( __FILE__, array( 'AstronautPortfolioManager\Plugin', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'AstronautPortfolioManager\Plugin', 'deactivate' ) );

add_action(
	'plugins_loaded',
	static function () {
		AstronautPortfolioManager\Plugin::instance()->init();
	}
);
