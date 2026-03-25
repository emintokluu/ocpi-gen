/**
 * Charging profile period structure defines a time period in a charging profile, as used in:
 * ChargingProfile
 *
 * @see OCPI 2.2.1 - mod_charging - ChargingprofilePeriod class
 */
export interface ChargingprofilePeriod {
  /**
   * Start of the period, in seconds from the start of profile. The value of StartPeriod also defines
   * the stop time of the previous period.
   */
  start_period: number;

  /**
   * Charging rate limit during the profile period, in the applicable chargingRateUnit, for example
   * in Amperes (A) or Watts (W). Accepts at most one digit fraction (e.g. 8.1).
   */
  limit: number;
}
