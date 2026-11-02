<?php
/**
 * Obsługa formularzy: konsultacja ze zdjęciem + zamówienie leków (AJAX, e-mail zwykłym tekstem).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * E-mail jako zwykły tekst, każdy lek w nowej linii.
 */
function cl_send_mail( $subject, $body, $attachment = null ) {
	$contact = cl_contact();
	$headers = array( 'Content-Type: text/plain; charset=UTF-8' );
	$attachments = $attachment ? array( $attachment ) : array();
	return wp_mail( $contact['email'], $subject, $body, $headers, $attachments );
}

function cl_handle_consultation() {
	check_ajax_referer( 'cl_forms', 'nonce' );

	$owner = sanitize_text_field( wp_unslash( $_POST['owner_name'] ?? '' ) );
	$pet   = sanitize_text_field( wp_unslash( $_POST['pet_name'] ?? '' ) );
	$notes = sanitize_textarea_field( wp_unslash( $_POST['notes'] ?? '' ) );

	if ( '' === $owner || '' === $pet ) {
		wp_send_json_error( array( 'message' => 'Uzupełnij imię opiekuna i imię zwierzaka.' ), 400 );
	}

	// Zapisz zlecenie w kokpicie
	$order_id = wp_insert_post(
		array(
			'post_type'   => 'cl_order',
			'post_status' => 'publish',
			'post_title'  => sprintf( '[Zdjęcie] %s / %s', $pet, $owner ),
		)
	);

	$photo_path = '';
	$photo_url  = '';
	if ( ! empty( $_FILES['photo'] ) && ! empty( $_FILES['photo']['tmp_name'] ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$uploaded = wp_handle_upload( $_FILES['photo'], array( 'test_form' => false ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( ! empty( $uploaded['file'] ) ) {
			$photo_path = $uploaded['file'];
			$photo_url  = $uploaded['url'];
			if ( $order_id ) {
				update_post_meta( $order_id, '_cl_order_photo', $photo_url );
			}
		}
	}

	if ( $order_id ) {
		update_post_meta( $order_id, '_cl_order_type', 'photo' );
		update_post_meta( $order_id, '_cl_order_owner', $owner );
		update_post_meta( $order_id, '_cl_order_pet', $pet );
		update_post_meta( $order_id, '_cl_order_details', $notes );
		update_post_meta( $order_id, '_cl_order_done', '' );
	}

	$body = "Nowe zgłoszenie ze zdjęciem ze strony\n\n"
		. "Opiekun: {$owner}\n"
		. "Zwierzak: {$pet}\n"
		. "Uwagi: {$notes}\n"
		. ( $photo_url ? "Zdjęcie: {$photo_url}\n" : "Brak zdjęcia\n" )
		. "\nData: " . current_time( 'd.m.Y H:i' );

	$sent = cl_send_mail( 'Zgłoszenie ze zdjęciem — ' . $pet, $body, $photo_path ? $photo_path : null );

	if ( $sent || $order_id ) {
		wp_send_json_success();
	}
	wp_send_json_error( array( 'message' => 'send_failed' ), 500 );
}
add_action( 'wp_ajax_cl_consultation', 'cl_handle_consultation' );
add_action( 'wp_ajax_nopriv_cl_consultation', 'cl_handle_consultation' );

function cl_handle_medication() {
	check_ajax_referer( 'cl_forms', 'nonce' );

	$owner = sanitize_text_field( wp_unslash( $_POST['owner_name'] ?? '' ) );
	$phone = sanitize_text_field( wp_unslash( $_POST['phone'] ?? '' ) );
	$pet   = sanitize_text_field( wp_unslash( $_POST['pet_name'] ?? '' ) );
	$needs = sanitize_textarea_field( wp_unslash( $_POST['needs'] ?? '' ) );
	$city  = sanitize_text_field( wp_unslash( $_POST['city'] ?? '' ) );

	if ( '' === $owner || '' === $phone || '' === $pet || '' === $needs ) {
		wp_send_json_error( array( 'message' => 'Uzupełnij wszystkie pola i dodaj przynajmniej jeden lek.' ), 400 );
	}

	$order_id = wp_insert_post(
		array(
			'post_type'   => 'cl_order',
			'post_status' => 'publish',
			'post_title'  => sprintf( '[Leki] %s / %s', $pet, $owner ),
		)
	);
	if ( $order_id ) {
		update_post_meta( $order_id, '_cl_order_type', 'meds' );
		update_post_meta( $order_id, '_cl_order_owner', $owner );
		update_post_meta( $order_id, '_cl_order_phone', $phone );
		update_post_meta( $order_id, '_cl_order_pet', $pet );
		update_post_meta( $order_id, '_cl_order_details', $needs );
		update_post_meta( $order_id, '_cl_order_city', $city );
		update_post_meta( $order_id, '_cl_order_done', '' );
	}

	$body = "Prośba o przygotowanie/zamówienie leków\n\n"
		. "Opiekun: {$owner}\n"
		. "Telefon: {$phone}\n"
		. "Zwierzak: {$pet}\n"
		. ( $city ? "Miasto: {$city}\n" : '' )
		. "\nLeki:\n{$needs}\n"
		. "\nData: " . current_time( 'd.m.Y H:i' );

	$sent = cl_send_mail( 'przygotowanie/zamówienie leków — ' . $pet, $body );

	if ( $sent || $order_id ) {
		wp_send_json_success();
	}
	wp_send_json_error( array( 'message' => 'send_failed' ), 500 );
}
add_action( 'wp_ajax_cl_medication', 'cl_handle_medication' );
add_action( 'wp_ajax_nopriv_cl_medication', 'cl_handle_medication' );
