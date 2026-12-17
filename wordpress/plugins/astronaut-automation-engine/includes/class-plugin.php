<?php
/**
 * Core plugin bootstrap.
 *
 * @package AstronautAutomationEngine
 */

namespace AstronautAutomationEngine;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Main plugin class.
 */
final class Plugin {
	/**
	 * Singleton.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * Get instance.
	 */
	public static function instance(): Plugin {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Boot hooks.
	 */
	public function init(): void {
		load_plugin_textdomain( 'astronaut-automation-engine', false, dirname( plugin_basename( ASTRONAUT_AUTOMATION_ENGINE_FILE ) ) . '/languages' );
		add_action( 'admin_menu', array( $this, 'register_admin_menu' ) );
		add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );
		add_shortcode( 'astronaut_automation_engine', array( $this, 'render_shortcode' ) );
		add_action( 'init', array( $this, 'register_block' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_assets' ) );
	}

	/**
	 * Activation migrations.
	 */
	public static function activate(): void {
		self::maybe_install_tables();
		flush_rewrite_rules();
	}

	/**
	 * Deactivation.
	 */
	public static function deactivate(): void {
		flush_rewrite_rules();
	}

	/**
	 * Create tables with dbDelta.
	 */
	private static function maybe_install_tables(): void {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$charset = $wpdb->get_charset_collate();
		$prefix  = $wpdb->prefix . 'astronaut_automation_engine_';

		$sql = "CREATE TABLE {$prefix}workflows (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			payload longtext NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id)
		) {$charset};";
		dbDelta( $sql );

		$sql = "CREATE TABLE {$prefix}logs (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			payload longtext NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id)
		) {$charset};";
		dbDelta( $sql );

		update_option( 'astronaut_automation_engine_db_version', '1.0.0' );
	}

	/**
	 * Admin settings page.
	 */
	public function register_admin_menu(): void {
		add_menu_page(
			'Astronaut Automation Engine',
			'Astronaut Automation Engine',
			'manage_options',
			'astronaut-automation-engine',
			array( $this, 'render_admin_page' ),
			'dashicons-admin-generic',
			58
		);
	}

	/**
	 * Render admin page.
	 */
	public function render_admin_page(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		if ( isset( $_POST['astronaut_automation_engine_nonce'] ) && check_admin_referer( 'astronaut-automation-engine_save', 'astronaut_automation_engine_nonce' ) ) {
			$settings = array(
				'api_url'  => isset( $_POST['api_url'] ) ? esc_url_raw( wp_unslash( $_POST['api_url'] ) ) : '',
				'provider' => isset( $_POST['provider'] ) ? sanitize_text_field( wp_unslash( $_POST['provider'] ) ) : 'openai',
			);
			update_option( 'astronaut_automation_engine_settings', $settings );
			echo '<div class="notice notice-success"><p>' . esc_html__( 'Settings saved.', 'astronaut-automation-engine' ) . '</p></div>';
		}
		$settings = get_option( 'astronaut_automation_engine_settings', array() );
		?>
		<div class="wrap">
			<h1><?php echo esc_html( 'Astronaut Automation Engine' ); ?></h1>
			<form method="post">
				<?php wp_nonce_field( 'astronaut-automation-engine_save', 'astronaut_automation_engine_nonce' ); ?>
				<table class="form-table">
					<tr>
						<th><label for="api_url"><?php esc_html_e( 'API URL', 'astronaut-automation-engine' ); ?></label></th>
						<td><input name="api_url" id="api_url" type="url" class="regular-text" value="<?php echo esc_attr( $settings['api_url'] ?? '' ); ?>" /></td>
					</tr>
					<tr>
						<th><label for="provider"><?php esc_html_e( 'Provider', 'astronaut-automation-engine' ); ?></label></th>
						<td>
							<select name="provider" id="provider">
								<option value="openai" <?php selected( $settings['provider'] ?? '', 'openai' ); ?>>OpenAI</option>
								<option value="gemini" <?php selected( $settings['provider'] ?? '', 'gemini' ); ?>>Gemini</option>
								<option value="knowledge" <?php selected( $settings['provider'] ?? '', 'knowledge' ); ?>>Knowledge</option>
							</select>
						</td>
					</tr>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}

	/**
	 * REST routes with permission callbacks.
	 */
	public function register_rest_routes(): void {
		register_rest_route(
			'astronaut/v1',
			'/astronaut-automation-engine',
			array(
				'methods'             => 'GET',
				'callback'            => array( $this, 'rest_get' ),
				'permission_callback' => static function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}

	/**
	 * REST GET handler.
	 *
	 * @param \WP_REST_Request $request Request.
	 */
	public function rest_get( \WP_REST_Request $request ): \WP_REST_Response {
		unset( $request );
		$settings = get_option( 'astronaut_automation_engine_settings', array() );
		return new \WP_REST_Response(
			array(
				'plugin'   => 'astronaut-automation-engine',
				'settings' => array(
					'provider' => sanitize_text_field( $settings['provider'] ?? 'openai' ),
					'api_url'  => esc_url_raw( $settings['api_url'] ?? '' ),
				),
			),
			200
		);
	}

	/**
	 * Shortcode renderer.
	 *
	 * @param array $atts Attributes.
	 */
	public function render_shortcode( $atts = array() ): string {
		$atts = shortcode_atts(
			array(
				'title' => 'Astronaut Automation Engine',
			),
			$atts,
			'astronaut_automation_engine'
		);
		ob_start();
		?>
		<div class="astronaut-plugin astronaut-automation-engine">
			<strong><?php echo esc_html( $atts['title'] ); ?></strong>
			<p><?php echo esc_html__( 'WordPress mode is active. Connect API URL in plugin settings to sync with the Next.js platform.', 'astronaut-automation-engine' ); ?></p>
		</div>
		<?php
		return (string) ob_get_clean();
	}

	/**
	 * Register Gutenberg block.
	 */
	public function register_block(): void {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}
		register_block_type(
			'astronaut-automation-engine/widget',
			array(
				'render_callback' => array( $this, 'render_shortcode' ),
			)
		);
	}

	/**
	 * Front assets.
	 */
	public function enqueue_assets(): void {
		wp_register_style(
			'astronaut-automation-engine',
			ASTRONAUT_AUTOMATION_ENGINE_URL . 'assets/style.css',
			array(),
			ASTRONAUT_AUTOMATION_ENGINE_VERSION
		);
		wp_enqueue_style( 'astronaut-automation-engine' );
	}
}
