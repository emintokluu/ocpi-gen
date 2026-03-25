/**
 * Specifies one exceptional period for opening or access hours.
 *
 * @see OCPI 2.2.1 - mod_locations - ExceptionalPeriod class
 */
export interface ExceptionalPeriod {
  /**
   * Begin of the exception. In UTC, `time_zone` field can be used to convert to local time.
   */
  period_begin: string;

  /**
   * End of the exception. In UTC, `time_zone` field can be used to convert to local time.
   */
  period_end: string;
}
