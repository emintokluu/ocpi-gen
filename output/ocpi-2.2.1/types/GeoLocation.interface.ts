/**
 * This class defines the geo location of the Charge Point. The geodetic system to be used is WGS
 * 84.
 *
 * @remarks
 * Five decimal places is seen as a minimum for GPS coordinates of the Charge Point as this gives
 * approximately 1 meter precision.
 *
 * @see OCPI 2.2.1 - mod_locations - GeoLocation class
 */
export interface GeoLocation {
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
}
