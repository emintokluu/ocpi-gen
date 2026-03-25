import { ChargingProfileResultType } from '../enums/ChargingProfileResultType.enum';

/**
 * The ChargingProfileResult object is send by the CPO to the given `response_url` in a POST
 * request. It contains the result of the PUT (SetChargingProfile) request send by the eMSP.
 *
 * @see OCPI 2.2.1 - mod_charging - ChargingProfileResult Object
 */
export interface ChargingProfileResult {
  /**
   * The EVSE will indicate if it was able to process the new/updated charging profile.
   */
  result: ChargingProfileResultType;
}
