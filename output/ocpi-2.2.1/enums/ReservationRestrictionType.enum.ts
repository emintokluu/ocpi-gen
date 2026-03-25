/**
 * The ReservationRestrictionType enum.
 *
 * @remarks
 * When a Tariff has both, `RESERVATION` and `RESERVATION_EXPIRES` TariffElements,
 *
 * @see OCPI 2.2.1 - mod_tariffs - ReservationRestrictionType enum
 */
export enum ReservationRestrictionType {
  /** Used in TariffElements to describe costs for a reservation. */
  RESERVATION = 'RESERVATION',

  /** Used in TariffElements to describe costs for a reservation that expires (i.e. driver does not start a charging session before expiry_date of the reservation). */
  RESERVATION_EXPIRES = 'RESERVATION_EXPIRES',
}
