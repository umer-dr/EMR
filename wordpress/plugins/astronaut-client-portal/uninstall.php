<?php
/**
 * Uninstall cleanup for Astronaut Client Portal.
 *
 * @package AstronautClientPortal
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'astronaut_client_portal_settings' );
delete_option( 'astronaut_client_portal_db_version' );

global $wpdb;
$prefix = $wpdb->prefix . 'astronaut_client_portal_';
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}projects" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}tasks" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}files" );
$wpdb->query( "DROP TABLE IF EXISTS {$prefix}messages" );
