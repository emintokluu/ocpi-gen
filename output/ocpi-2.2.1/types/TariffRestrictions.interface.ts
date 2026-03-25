import { DayOfWeek } from '../enums/DayOfWeek.enum';
import { ReservationRestrictionType } from '../enums/ReservationRestrictionType.enum';

/**
 * These restrictions are not for the entire Charging Session. They only describe if and when a
 * TariffElement becomes active or inactive during a Charging Session. When more than one
 * restriction is set, they are to be threaded as a logical AND. So all need to be valid before
 * this tariff is active.
 *
 * @see OCPI 2.2.1 - mod_tariffs - TariffRestrictions class
 */
export interface TariffRestrictions {
  /**
   * Start time of day in local time, the time zone is defined in the `time_zone` field of the
   * Location, for example 13:30, valid from this time of the day. Must be in 24h format with leading
   * zeros. Hour/Minute separator: ":" Regex: `([0-1][0-9]\|2[0-3]):[0-5][0-9]`
   * @maxLength 5
   */
  start_time?: string;

  /**
   * End time of day in local time, the time zone is defined in the `time_zone` field of the
   * Location, for example 19:45, valid until this time of the day. Same syntax as `start_time`. If
   * end_time < start_time then the period wraps around to the next day. To stop at end of the day
   * use: 00:00.
   * @maxLength 5
   */
  end_time?: string;

  /**
   * Start date in local time, the time zone is defined in the `time_zone` field of the Location, for
   * example: 2015-12-24, valid from this day (inclusive). Regex:
   * `([12][0-9]{3})-(0[1-9]\|1[0-2])-(0[1-9]\|[12][0-9]\|3[01])`
   * @maxLength 10
   */
  start_date?: string;

  /**
   * End date in local time, the time zone is defined in the `time_zone` field of the Location, for
   * example: 2015-12-27, valid until this day (exclusive). Same syntax as `start_date`.
   * @maxLength 10
   */
  end_date?: string;

  /**
   * Minimum consumed energy in kWh, for example 20, valid from this amount of energy (inclusive)
   * being used.
   */
  min_kwh?: number;

  /**
   * Maximum consumed energy in kWh, for example 50, valid until this amount of energy (exclusive)
   * being used.
   */
  max_kwh?: number;

  /**
   * Sum of the minimum current (in Amperes) over all phases, for example 5. When the EV is charging
   * with more than, or equal to, the defined amount of current, this TariffElement is/becomes
   * active. If the charging current is or becomes lower, this TariffElement is not or no longer
   * valid and becomes inactive. This describes NOT the minimum current over the entire Charging
   * Session. This restriction can make a TariffElement become active when the charging current is
   * above the defined value, but the TariffElement MUST no longer be active when the charging
   * current drops below the defined value.
   */
  min_current?: number;

  /**
   * Sum of the maximum current (in Amperes) over all phases, for example 20. When the EV is charging
   * with less than the defined amount of current, this TariffElement becomes/is active. If the
   * charging current is or becomes higher, this TariffElement is not or no longer valid and becomes
   * inactive. This describes NOT the maximum current over the entire Charging Session. This
   * restriction can make a TariffElement become active when the charging current is below this
   * value, but the TariffElement MUST no longer be active when the charging current raises above the
   * defined value.
   */
  max_current?: number;

  /**
   * Minimum power in kW, for example 5. When the EV is charging with more than, or equal to, the
   * defined amount of power, this TariffElement is/becomes active. If the charging power is or
   * becomes lower, this TariffElement is not or no longer valid and becomes inactive. This describes
   * NOT the minimum power over the entire Charging Session. This restriction can make a
   * TariffElement become active when the charging power is above this value, but the TariffElement
   * MUST no longer be active when the charging power drops below the defined value.
   */
  min_power?: number;

  /**
   * Maximum power in kW, for example 20. When the EV is charging with less than the defined amount
   * of power, this TariffElement becomes/is active. If the charging power is or becomes higher, this
   * TariffElement is not or no longer valid and becomes inactive. This describes NOT the maximum
   * power over the entire Charging Session. This restriction can make a TariffElement become active
   * when the charging power is below this value, but the TariffElement MUST no longer be active when
   * the charging power raises above the defined value.
   */
  max_power?: number;

  /**
   * Minimum duration in seconds the Charging Session MUST last (inclusive). When the duration of a
   * Charging Session is longer than the defined value, this TariffElement is or becomes active.
   * Before that moment, this TariffElement is not yet active.
   */
  min_duration?: number;

  /**
   * Maximum duration in seconds the Charging Session MUST last (exclusive). When the duration of a
   * Charging Session is shorter than the defined value, this TariffElement is or becomes active.
   * After that moment, this TariffElement is no longer active.
   */
  max_duration?: number;

  /**
   * Which day(s) of the week this TariffElement is active.
   */
  day_of_week?: DayOfWeek[];

  /**
   * When this field is present, the TariffElement describes reservation costs. A reservation starts
   * when the reservation is made, and ends when the driver starts charging on the reserved
   * EVSE/Location, or when the reservation expires. A reservation can only have: FLAT and TIME
   * TariffDimensions, where `TIME` is for the duration of the reservation.
   */
  reservation?: ReservationRestrictionType;
}
