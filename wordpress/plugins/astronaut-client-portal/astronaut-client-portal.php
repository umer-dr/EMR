<?php
/**
 * Plugin Name: Astronaut Client Portal
 * Description: Client registration, project submission, dashboard, tasks, files, notifications, and milestones.
 * Version: 1.0.0
 * Author: Astronaut Solutions
 * Author URI: https://astronautsolutions.com
 * Requires at least: 6.4
 * Requires PHP: 8.2
 * Text Domain: astronaut-client-portal
 * License: GPLv2 or later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASTRONAUT_CLIENT_PORTAL_VERSION', '1.0.0' );
define( 'ASTRONAUT_CLIENT_PORTAL_FILE', __FILE__ );
define( 'ASTRONAUT_CLIENT_PORTAL_PATH', plugin_dir_path( __FILE__ ) );
define( 'ASTRONAUT_CLIENT_PORTAL_URL', plugin_dir_url( __FILE__ ) );

require_once ASTRONAUT_CLIENT_PORTAL_PATH . 'includes/class-plugin.php';

register_activation_hook( __FILE__, array( 'AstronautClientPortal\Plugin', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'AstronautClientPortal\Plugin', 'deactivate' ) );

add_action(
	'plugins_loaded',
	static function () {
		AstronautClientPortal\Plugin::instance()->init();
	}
);
