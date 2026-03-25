import type { ChargingProfile } from './ChargingProfile.interface';

/**
 * The ActiveChargingProfile class.
 *
 * @see OCPI 2.2.1 - mod_charging - ActiveChargingProfile class
 */
export interface ActiveChargingProfile {
  /**
   * Date and time at which the Charge Point has calculated this ActiveChargingProfile. All time
   * measurements within the profile are relative to this timestamp.
   */
  start_date_time: string;

  /**
   * Charging profile structure defines a list of charging periods.
   */
  charging_profile: ChargingProfile;
}
