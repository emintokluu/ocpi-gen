/**
 * References to location details.
 *
 * @see OCPI 2.2.1 - mod_tokens - LocationReferences class
 */
export interface LocationReferences {
  /**
   * Unique identifier for the location.
   * @maxLength 36
   */
  location_id: string;

  /**
   * Unique identifiers for EVSEs within the CPO's platform for the EVSE within the given location.
   * @maxLength 36
   */
  evse_uids?: string[];
}
