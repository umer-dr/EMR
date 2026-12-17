<?php
/**
 * Uninstall cleanup for Astronaut AI Assistant.
 *
 * @package AstronautAiAssistant
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'astronaut_ai_assistant_settings' );
delete_option( 'astronaut_ai_assistant_db_version' );

global $wpdb;
$prefix = $wpdb->prefix . 'astronaut_ai_assistant_';
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}conversations" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}messages" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}knowledge" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}settings" );
