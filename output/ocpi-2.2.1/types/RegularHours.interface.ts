/**
 * Regular recurring operation or access hours.
 *
 * @see OCPI 2.2.1 - mod_locations - RegularHours class
 */
export interface RegularHours {
  /**
   * Number of day in the week, from Monday (1) till Sunday (7)
   * @maxLength 1
   */
  weekday: number;

  /**
   * Begin of the regular period, in local time, given in hours and minutes. Must be in 24h format
   * with leading zeros. Example: "18:15". Hour/Minute separator: ":" Regex: `([0-1][0-9]\
   * @maxLength 5
   */
  period_begin: string;

  /**
   * End of the regular period, in local time, syntax as for `period_begin`. Must be later than
   * `period_begin`.
   * @maxLength 5
   */
  period_end: string;
}
