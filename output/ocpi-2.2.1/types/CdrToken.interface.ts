/**
 * The CdrToken class.
 *
 * @see OCPI 2.2.1 - mod_cdrs - CdrToken class
 */
export interface CdrToken {
  /**
   * ISO-3166 alpha-2 country code of the MSP that 'owns' this Token.
   * @maxLength 2
   */
  country_code: string;

  /**
   * ID of the eMSP that 'owns' this Token (following the ISO-15118 standard).
   * @maxLength 3
   */
  party_id: string;

  /**
   * Unique ID by which this Token can be identified. This is the field used by the CPO's system
   * (RFID reader on the Charge Point) to identify this token. Currently, in most cases: `type=RFID`,
   * this is the RFID hidden ID as read by the RFID reader, but that is not a requirement. If this is
   * a `type=APP_USER` Token, it will be a unique, by the eMSP, generated ID.
   * @maxLength 36
   */
  uid: string;

  /**
   * Uniquely identifies the EV driver contract token within the eMSP's platform (and suboperator
   * platforms). Recommended to follow the specification for eMA ID from "eMI3 standard version V1.0"
   * (http://emi3group.com/documents-links/[http://emi3group.com/documents-links/]) "Part 2: business
   * objects."
   * @maxLength 36
   */
  contract_id: string;
}
