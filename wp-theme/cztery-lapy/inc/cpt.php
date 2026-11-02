<?php
/**
 * Własne typy treści: Cennik (cl_pricing), Zespół (cl_team), Baza zatruć (cl_poison).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function cl_register_cpts() {

	register_post_type(
		'cl_pricing',
		array(
			'labels'              => array(
				'name'          => 'Cennik',
				'singular_name' => 'Pozycja cennika',
				'add_new_item'  => 'Dodaj pozycję cennika',
				'edit_item'     => 'Edytuj pozycję cennika',
			),
			'public'              => false,
			'show_ui'             => true,
			'show_in_menu'        => true,
			'menu_icon'           => 'dashicons-list-view',
			'menu_position'       => 26,
			'supports'            => array( 'title' ),
			'exclude_from_search' => true,
		)
	);

	register_post_type(
		'cl_team',
		array(
			'labels'              => array(
				'name'          => 'Zespół',
				'singular_name' => 'Członek zespołu',
				'add_new_item'  => 'Dodaj lekarza',
				'edit_item'     => 'Edytuj lekarza',
			),
			'public'              => false,
			'show_ui'             => true,
			'show_in_menu'        => true,
			'menu_icon'           => 'dashicons-groups',
			'menu_position'       => 27,
			'supports'            => array( 'title', 'editor', 'thumbnail' ),
			'exclude_from_search' => true,
		)
	);

	register_post_type(
		'cl_poison',
		array(
			'labels'              => array(
				'name'          => 'Baza zatruć',
				'singular_name' => 'Substancja',
				'add_new_item'  => 'Dodaj substancję',
				'edit_item'     => 'Edytuj substancję',
			),
			'public'              => false,
			'show_ui'             => true,
			'show_in_menu'        => true,
			'menu_icon'           => 'dashicons-warning',
			'menu_position'       => 28,
			'supports'            => array( 'title' ),
			'exclude_from_search' => true,
		)
	);

	register_post_type(
		'cl_order',
		array(
			'labels'              => array(
				'name'          => 'Zlecenia',
				'singular_name' => 'Zlecenie',
			),
			'public'              => false,
			'show_ui'             => false,
			'supports'            => array( 'title' ),
			'exclude_from_search' => true,
		)
	);
}
add_action( 'init', 'cl_register_cpts' );

/* -------------------------------------------------------------------------
 * Pola meta — Cennik
 * ---------------------------------------------------------------------- */

function cl_pricing_metabox() {
	add_meta_box( 'cl_pricing_meta', 'Dane pozycji', 'cl_pricing_metabox_html', 'cl_pricing', 'normal', 'high' );
}
add_action( 'add_meta_boxes', 'cl_pricing_metabox' );

function cl_pricing_metabox_html( $post ) {
	wp_nonce_field( 'cl_pricing_save', 'cl_pricing_nonce' );
	$price    = get_post_meta( $post->ID, '_cl_price', true );
	$category = get_post_meta( $post->ID, '_cl_price_category', true );
	$order    = get_post_meta( $post->ID, '_cl_price_order', true );
	?>
	<p>
		<label for="cl_price"><strong>Cena</strong> (np. 90 zł, od 362 zł, cena zależna od wagi)</label><br>
		<input type="text" id="cl_price" name="cl_price" value="<?php echo esc_attr( $price ); ?>" class="widefat">
	</p>
	<p>
		<label for="cl_price_category"><strong>Kategoria</strong></label><br>
		<select id="cl_price_category" name="cl_price_category" class="widefat">
			<option value="primary" <?php selected( $category, 'primary' ); ?>>Wizyty i Konsultacje</option>
			<option value="secondary" <?php selected( $category, 'secondary' ); ?>>Diagnostyka i Zabiegi</option>
		</select>
	</p>
	<p>
		<label for="cl_price_order"><strong>Kolejność</strong> (mniejsza liczba = wyżej na liście)</label><br>
		<input type="number" id="cl_price_order" name="cl_price_order" value="<?php echo esc_attr( '' !== $order ? $order : 0 ); ?>" class="widefat">
	</p>
	<?php
}

function cl_pricing_save( $post_id ) {
	if ( ! isset( $_POST['cl_pricing_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cl_pricing_nonce'] ) ), 'cl_pricing_save' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	update_post_meta( $post_id, '_cl_price', sanitize_text_field( wp_unslash( $_POST['cl_price'] ?? '' ) ) );
	update_post_meta( $post_id, '_cl_price_category', in_array( $_POST['cl_price_category'] ?? '', array( 'primary', 'secondary' ), true ) ? sanitize_text_field( wp_unslash( $_POST['cl_price_category'] ) ) : 'primary' );
	update_post_meta( $post_id, '_cl_price_order', intval( $_POST['cl_price_order'] ?? 0 ) );
}
add_action( 'save_post_cl_pricing', 'cl_pricing_save' );

/* -------------------------------------------------------------------------
 * Pola meta — Zespół
 * ---------------------------------------------------------------------- */

function cl_team_metabox() {
	add_meta_box( 'cl_team_meta', 'Dane lekarza', 'cl_team_metabox_html', 'cl_team', 'normal', 'high' );
}
add_action( 'add_meta_boxes', 'cl_team_metabox' );

function cl_team_metabox_html( $post ) {
	wp_nonce_field( 'cl_team_save', 'cl_team_nonce' );
	$spec  = get_post_meta( $post->ID, '_cl_team_spec', true );
	$order = get_post_meta( $post->ID, '_cl_team_order', true );
	?>
	<p>
		<label for="cl_team_spec"><strong>Specjalizacja</strong> (np. Interna, diagnostyka obrazowa, chirurgia)</label><br>
		<input type="text" id="cl_team_spec" name="cl_team_spec" value="<?php echo esc_attr( $spec ); ?>" class="widefat">
	</p>
	<p>Opis lekarza wpisz w głównym polu treści. Zdjęcie ustaw jako „Obrazek wyróżniający".</p>
	<p>
		<label for="cl_team_order"><strong>Kolejność</strong> (mniejsza liczba = wyżej na liście)</label><br>
		<input type="number" id="cl_team_order" name="cl_team_order" value="<?php echo esc_attr( '' !== $order ? $order : 0 ); ?>" class="widefat">
	</p>
	<?php
}

function cl_team_save( $post_id ) {
	if ( ! isset( $_POST['cl_team_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cl_team_nonce'] ) ), 'cl_team_save' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	update_post_meta( $post_id, '_cl_team_spec', sanitize_text_field( wp_unslash( $_POST['cl_team_spec'] ?? '' ) ) );
	update_post_meta( $post_id, '_cl_team_order', intval( $_POST['cl_team_order'] ?? 0 ) );
}
add_action( 'save_post_cl_team', 'cl_team_save' );

/* -------------------------------------------------------------------------
 * Pola meta — Baza zatruć
 * ---------------------------------------------------------------------- */

function cl_poison_metabox() {
	add_meta_box( 'cl_poison_meta', 'Dane substancji', 'cl_poison_metabox_html', 'cl_poison', 'normal', 'high' );
}
add_action( 'add_meta_boxes', 'cl_poison_metabox' );

function cl_poison_metabox_html( $post ) {
	wp_nonce_field( 'cl_poison_save', 'cl_poison_nonce' );
	$note     = get_post_meta( $post->ID, '_cl_poison_note', true );
	$name_en  = get_post_meta( $post->ID, '_cl_poison_name_en', true );
	$note_en  = get_post_meta( $post->ID, '_cl_poison_note_en', true );
	$pets     = get_post_meta( $post->ID, '_cl_poison_pets', true );
	$severity = get_post_meta( $post->ID, '_cl_poison_severity', true );
	?>
	<p>
		<label for="cl_poison_note"><strong>Uwaga (PL)</strong> — np. „Teobromina, kofeina"</label><br>
		<input type="text" id="cl_poison_note" name="cl_poison_note" value="<?php echo esc_attr( $note ); ?>" class="widefat">
	</p>
	<p>
		<label for="cl_poison_name_en"><strong>Nazwa (EN)</strong></label><br>
		<input type="text" id="cl_poison_name_en" name="cl_poison_name_en" value="<?php echo esc_attr( $name_en ); ?>" class="widefat">
	</p>
	<p>
		<label for="cl_poison_note_en"><strong>Uwaga (EN)</strong></label><br>
		<input type="text" id="cl_poison_note_en" name="cl_poison_note_en" value="<?php echo esc_attr( $note_en ); ?>" class="widefat">
	</p>
	<p>
		<label for="cl_poison_pets"><strong>Dotyczy zwierząt</strong></label><br>
		<select id="cl_poison_pets" name="cl_poison_pets" class="widefat">
			<option value="oba" <?php selected( $pets, 'oba' ); ?>>Pies i kot</option>
			<option value="pies" <?php selected( $pets, 'pies' ); ?>>Pies</option>
			<option value="kot" <?php selected( $pets, 'kot' ); ?>>Kot</option>
		</select>
	</p>
	<p>
		<label for="cl_poison_severity"><strong>Poziom niebezpieczeństwa</strong></label><br>
		<select id="cl_poison_severity" name="cl_poison_severity" class="widefat">
			<option value="pilne" <?php selected( $severity, 'pilne' ); ?>>🔴 Pilne</option>
			<option value="uwaga" <?php selected( $severity, 'uwaga' ); ?>>🟡 Uwaga</option>
			<option value="niskie" <?php selected( $severity, 'niskie' ); ?>>🟢 Niskie ryzyko</option>
		</select>
	</p>
	<?php
}

function cl_poison_save( $post_id ) {
	if ( ! isset( $_POST['cl_poison_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cl_poison_nonce'] ) ), 'cl_poison_save' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	update_post_meta( $post_id, '_cl_poison_note', sanitize_text_field( wp_unslash( $_POST['cl_poison_note'] ?? '' ) ) );
	update_post_meta( $post_id, '_cl_poison_name_en', sanitize_text_field( wp_unslash( $_POST['cl_poison_name_en'] ?? '' ) ) );
	update_post_meta( $post_id, '_cl_poison_note_en', sanitize_text_field( wp_unslash( $_POST['cl_poison_note_en'] ?? '' ) ) );
	update_post_meta( $post_id, '_cl_poison_pets', in_array( $_POST['cl_poison_pets'] ?? '', array( 'pies', 'kot', 'oba' ), true ) ? sanitize_text_field( wp_unslash( $_POST['cl_poison_pets'] ) ) : 'oba' );
	update_post_meta( $post_id, '_cl_poison_severity', in_array( $_POST['cl_poison_severity'] ?? '', array( 'pilne', 'uwaga', 'niskie' ), true ) ? sanitize_text_field( wp_unslash( $_POST['cl_poison_severity'] ) ) : 'uwaga' );
}
add_action( 'save_post_cl_poison', 'cl_poison_save' );

/* -------------------------------------------------------------------------
 * Kolumny w listach admina
 * ---------------------------------------------------------------------- */

function cl_pricing_columns( $cols ) {
	return array(
		'cb'       => $cols['cb'],
		'title'    => 'Nazwa',
		'price'    => 'Cena',
		'category' => 'Kategoria',
		'porder'   => 'Kolejność',
		'date'     => 'Data',
	);
}
add_filter( 'manage_cl_pricing_posts_columns', 'cl_pricing_columns' );

function cl_pricing_column_content( $col, $post_id ) {
	if ( 'price' === $col ) {
		echo esc_html( get_post_meta( $post_id, '_cl_price', true ) );
	}
	if ( 'category' === $col ) {
		echo 'primary' === get_post_meta( $post_id, '_cl_price_category', true ) ? esc_html( 'Wizyty i Konsultacje' ) : esc_html( 'Diagnostyka i Zabiegi' );
	}
	if ( 'porder' === $col ) {
		echo esc_html( get_post_meta( $post_id, '_cl_price_order', true ) );
	}
}
add_action( 'manage_cl_pricing_posts_custom_column', 'cl_pricing_column_content', 10, 2 );

function cl_poison_columns( $cols ) {
	return array(
		'cb'       => $cols['cb'],
		'title'    => 'Nazwa (PL)',
		'severity' => 'Zagrożenie',
		'pets'     => 'Dotyczy',
		'date'     => 'Data',
	);
}
add_filter( 'manage_cl_poison_posts_columns', 'cl_poison_columns' );

function cl_poison_column_content( $col, $post_id ) {
	if ( 'severity' === $col ) {
		$map  = array(
			'pilne'  => '🔴 Pilne',
			'uwaga'  => '🟡 Uwaga',
			'niskie' => '🟢 Niskie ryzyko',
		);
		$sev  = get_post_meta( $post_id, '_cl_poison_severity', true );
		echo esc_html( $map[ $sev ] ?? $sev );
	}
	if ( 'pets' === $col ) {
		$map  = array(
			'pies' => 'Pies',
			'kot'  => 'Kot',
			'oba'  => 'Pies i kot',
		);
		$pets = get_post_meta( $post_id, '_cl_poison_pets', true );
		echo esc_html( $map[ $pets ] ?? $pets );
	}
}
add_action( 'manage_cl_poison_posts_custom_column', 'cl_poison_column_content', 10, 2 );

/* -------------------------------------------------------------------------
 * Pomocnicze zapytania dla szablonów
 * ---------------------------------------------------------------------- */

function cl_get_pricing( $category ) {
	$q = new WP_Query(
		array(
			'post_type'      => 'cl_pricing',
			'posts_per_page' => -1,
			'post_status'    => 'publish',
			'meta_key'       => '_cl_price_order',
			'orderby'        => 'meta_value_num',
			'order'          => 'ASC',
			'meta_query'     => array(
				array(
					'key'   => '_cl_price_category',
					'value' => $category,
				),
			),
		)
	);
	$items = array();
	foreach ( $q->posts as $p ) {
		$items[] = array(
			'name'  => get_the_title( $p ),
			'price' => get_post_meta( $p->ID, '_cl_price', true ),
		);
	}
	return $items;
}

function cl_get_team() {
	$q = new WP_Query(
		array(
			'post_type'      => 'cl_team',
			'posts_per_page' => -1,
			'post_status'    => 'publish',
			'meta_key'       => '_cl_team_order',
			'orderby'        => 'meta_value_num',
			'order'          => 'ASC',
		)
	);
	$members = array();
	foreach ( $q->posts as $p ) {
		$members[] = array(
			'name'  => get_the_title( $p ),
			'spec'  => get_post_meta( $p->ID, '_cl_team_spec', true ),
			'desc'  => wp_strip_all_tags( $p->post_content ),
			'image' => get_the_post_thumbnail_url( $p, 'large' ),
		);
	}
	return $members;
}

function cl_get_poisons() {
	$q = new WP_Query(
		array(
			'post_type'      => 'cl_poison',
			'posts_per_page' => -1,
			'post_status'    => 'publish',
			'orderby'        => 'title',
			'order'          => 'ASC',
		)
	);
	$items = array();
	foreach ( $q->posts as $p ) {
		$items[] = array(
			'name'     => get_the_title( $p ),
			'nameEn'   => get_post_meta( $p->ID, '_cl_poison_name_en', true ),
			'note'     => get_post_meta( $p->ID, '_cl_poison_note', true ),
			'noteEn'   => get_post_meta( $p->ID, '_cl_poison_note_en', true ),
			'pets'     => get_post_meta( $p->ID, '_cl_poison_pets', true ),
			'severity' => get_post_meta( $p->ID, '_cl_poison_severity', true ),
		);
	}
	return $items;
}
