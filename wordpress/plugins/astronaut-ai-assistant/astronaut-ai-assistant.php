<?php
/**
 * Plugin Name: Astronaut AI Assistant
 * Description: Configurable AI chatbot widget with knowledge base, conversation storage, and provider settings.
 * Version: 1.0.0
 * Author: Astronaut Solutions
 * Author URI: https://astronautsolutions.com
 * Requires at least: 6.4
 * Requires PHP: 8.2
 * Text Domain: astronaut-ai-assistant
 * License: GPLv2 or later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASTRONAUT_AI_ASSISTANT_VERSION', '1.0.0' );
define( 'ASTRONAUT_AI_ASSISTANT_FILE', __FILE__ );
define( 'ASTRONAUT_AI_ASSISTANT_PATH', plugin_dir_path( __FILE__ ) );
define( 'ASTRONAUT_AI_ASSISTANT_URL', plugin_dir_url( __FILE__ ) );

require_once ASTRONAUT_AI_ASSISTANT_PATH . 'includes/class-plugin.php';

register_activation_hook( __FILE__, array( 'AstronautAiAssistant\Plugin', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'AstronautAiAssistant\Plugin', 'deactivate' ) );

add_action(
	'plugins_loaded',
	static function () {
		AstronautAiAssistant\Plugin::instance()->init();
	}
);
