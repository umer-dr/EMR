<?php
/**
 * Plugin Name: Astronaut Automation Engine
 * Description: AI-assisted requirement analysis, brief generation, email notifications, webhooks, and workflow logs.
 * Version: 1.0.0
 * Author: Astronaut Solutions
 * Author URI: https://astronautsolutions.com
 * Requires at least: 6.4
 * Requires PHP: 8.2
 * Text Domain: astronaut-automation-engine
 * License: GPLv2 or later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASTRONAUT_AUTOMATION_ENGINE_VERSION', '1.0.0' );
define( 'ASTRONAUT_AUTOMATION_ENGINE_FILE', __FILE__ );
define( 'ASTRONAUT_AUTOMATION_ENGINE_PATH', plugin_dir_path( __FILE__ ) );
define( 'ASTRONAUT_AUTOMATION_ENGINE_URL', plugin_dir_url( __FILE__ ) );

require_once ASTRONAUT_AUTOMATION_ENGINE_PATH . 'includes/class-plugin.php';

register_activation_hook( __FILE__, array( 'AstronautAutomationEngine\Plugin', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'AstronautAutomationEngine\Plugin', 'deactivate' ) );

add_action(
	'plugins_loaded',
	static function () {
		AstronautAutomationEngine\Plugin::instance()->init();
	}
);
