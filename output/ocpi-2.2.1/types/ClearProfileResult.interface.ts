import { ChargingProfileResultType } from '../enums/ChargingProfileResultType.enum';

/**
 * The ClearProfileResult object is send by the CPO to the given `response_url` in a POST request.
 * It contains the result of the DELETE (ClearProfile) request send by the eMSP.
 *
 * @see OCPI 2.2.1 - mod_charging - ClearProfileResult Object
 */
export interface ClearProfileResult {
  /**
   * The EVSE will indicate if it was able to process the removal of the charging profile
   * (ClearChargingProfile).
   */
  result: ChargingProfileResultType;
}
