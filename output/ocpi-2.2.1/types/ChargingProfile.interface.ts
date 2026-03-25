import { ChargingRateUnit } from '../enums/ChargingRateUnit.enum';
import type { ChargingprofilePeriod } from './ChargingprofilePeriod.interface';

/**
 * Charging profile class defines a list of charging periods.
 *
 * @see OCPI 2.2.1 - mod_charging - ChargingProfile class
 */
export interface ChargingProfile {
  /**
   * Starting point of an absolute profile. If absent the profile will be relative to start of
   * charging.
   */
  start_date_time?: string;

  /**
   * Duration of the charging profile in seconds. If the duration is left empty, the last period will
   * continue indefinitely or until end of the transaction in case start_date_time is absent.
   */
  duration?: number;

  /**
   * The unit of measure.
   */
  charging_rate_unit: ChargingRateUnit;

  /**
   * Minimum charging rate supported by the EV. The unit of measure is defined by the
   * chargingRateUnit. This parameter is intended to be used by a local smart charging algorithm to
   * optimize the power allocation for in the case a charging process is inefficient at lower
   * charging rates. Accepts at most one digit fraction (e.g. 8.1)
   */
  min_charging_rate?: number;

  /**
   * List of ChargingProfilePeriod elements defining maximum power or current usage over time.
   */
  charging_profile_period?: ChargingprofilePeriod[];
}
