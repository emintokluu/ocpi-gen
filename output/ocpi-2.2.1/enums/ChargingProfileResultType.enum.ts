/**
 * Result of a ChargingProfile request that the EVSE sends via the CPO to the eMSP.
 *
 * @see OCPI 2.2.1 - mod_charging - ChargingProfileResultType enum
 */
export enum ChargingProfileResultType {
  /** ChargingProfile request accepted by the EVSE. */
  ACCEPTED = 'ACCEPTED',

  /** ChargingProfile request rejected by the EVSE. */
  REJECTED = 'REJECTED',

  /** No Charging Profile(s) were found by the EVSE matching the request. */
  UNKNOWN = 'UNKNOWN',
}
