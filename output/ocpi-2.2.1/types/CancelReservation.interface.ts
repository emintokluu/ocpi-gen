/**
 * With CancelReservation the Sender can request the Cancel of an existing Reservation. The
 * CancelReservation needs to contain the `reservation_id` that was given by the Sender to the
 * `ReserveNow`. As there might be cost involved for a Reservation, canceling a reservation might
 * still result in a CDR being send for the reservation.
 *
 * @see OCPI 2.2.1 - mod_commands - CancelReservation Object
 */
export interface CancelReservation {
  /**
   * URL that the CommandResult POST should be send to. This URL might contain an unique ID to be
   * able to distinguish between CancelReservation requests.
   */
  response_url: string;

  /**
   * Reservation id, unique for this reservation. If the Charge Point already has a reservation that
   * matches this reservationId the Charge Point will replace the reservation.
   * @maxLength 36
   */
  reservation_id: string;
}
