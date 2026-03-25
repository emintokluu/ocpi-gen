/**
 * Defines the set of values that identify a token to which a Location might be published. At least
 * one of the following fields SHALL be set: `uid`, `visual_number`, or `group_id`. When `uid` is
 * set, `type` SHALL also be set. When `visual_number` is set, `issuer` SHALL also be set.
 *
 * @see OCPI 2.2.1 - mod_locations - PublishTokenType class
 */
export interface PublishTokenType {
  /**
   * Unique ID by which this Token can be identified.
   * @maxLength 36
   */
  uid?: string;

  /**
   * Visual readable number/identification as printed on the Token (RFID card).
   * @maxLength 64
   */
  visual_number?: string;

  /**
   * Issuing company, most of the times the name of the company printed on the token (RFID card), not
   * necessarily the eMSP.
   * @maxLength 64
   */
  issuer?: string;

  /**
   * This ID groups a couple of tokens. This can be used to make two or more tokens work as one.
   * @maxLength 36
   */
  group_id?: string;
}
