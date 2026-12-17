<?php
/**
 * Uninstall cleanup for Astronaut Automation Engine.
 *
 * @package AstronautAutomationEngine
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'astronaut_automation_engine_settings' );
delete_option( 'astronaut_automation_engine_db_version' );

global $wpdb;
$prefix = $wpdb->prefix . 'astronaut_automation_engine_';
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}workflows" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}logs" );
