import type { ActiveChargingProfile } from './ActiveChargingProfile.interface';
import { ChargingProfileResultType } from '../enums/ChargingProfileResultType.enum';

/**
 * The ActiveChargingProfileResult object is send by the CPO to the given `response_url` in a POST
 * request. It contains the result of the GET (ActiveChargingProfile) request send by the eMSP.
 *
 * @see OCPI 2.2.1 - mod_charging - ActiveChargingProfileResult Object
 */
export interface ActiveChargingProfileResult {
  /**
   * The EVSE will indicate if it was able to process the request for the ActiveChargingProfile
   */
  result: ChargingProfileResultType;

  /**
   * The requested ActiveChargingProfile, if the result field is set to: `ACCEPTED`
   */
  profile?: ActiveChargingProfile;
}
