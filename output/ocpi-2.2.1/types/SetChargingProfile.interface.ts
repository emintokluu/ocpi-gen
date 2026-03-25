import type { ChargingProfile } from './ChargingProfile.interface';

/**
 * Object set to a CPO to set a Charging Profile.
 *
 * @see OCPI 2.2.1 - mod_charging - SetChargingProfile Object
 */
export interface SetChargingProfile {
  /**
   * Contains limits for the available power or current over time.
   */
  charging_profile: ChargingProfile;

  /**
   * URL that the ChargingProfileResult POST should be send to. This URL might contain an unique ID
   * to be able to distinguish between GET ActiveChargingProfile requests.
   */
  response_url: string;
}
