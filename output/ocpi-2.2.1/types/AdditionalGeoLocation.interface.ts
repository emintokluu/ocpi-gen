import type { DisplayText } from './DisplayText.interface';

/**
 * This class defines an additional geo location that is relevant for the Charge Point. The
 * geodetic system to be used is WGS 84.
 *
 * @see OCPI 2.2.1 - mod_locations - AdditionalGeoLocation class
 */
export interface AdditionalGeoLocation {
  /**
   * Latitude of the point in decimal degree. Example: 50.770774. Decimal separator: "." Regex:
   * `-?[0-9]{1,2}\.[0-9]{5,7}`
   * @maxLength 10
   */
  latitude: string;

  /**
   * Longitude of the point in decimal degree. Example: -126.104965. Decimal separator: "." Regex:
   * `-?[0-9]{1,3}\.[0-9]{5,7}`
   * @maxLength 11
   */
  longitude: string;

  /**
   * Name of the point in local language or as written at the location. For example the street name
   * of a parking lot entrance or it's number.
   */
  name?: DisplayText;
}
