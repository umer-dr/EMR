<?php
/**
 * Uninstall cleanup for Astronaut Portfolio Manager.
 *
 * @package AstronautPortfolioManager
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'astronaut_portfolio_manager_settings' );
delete_option( 'astronaut_portfolio_manager_db_version' );

global $wpdb;
$prefix = $wpdb->prefix . 'astronaut_portfolio_manager_';

