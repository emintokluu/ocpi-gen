/**
 * This class contains the signed and the plain/unsigned data. By decoding the data, the receiver
 * can check if the content has not been altered.
 *
 * @see OCPI 2.2.1 - mod_cdrs - SignedValue class
 */
export interface SignedValue {
  /**
   * Nature of the value, in other words, the event this value belongs to. Possible values at moment
   * of writing: - Start (value at the start of the Session) - End (signed value at the end of the
   * Session) - Intermediate (signed values take during the Session, after Start, before End) Others
   * might be added later.
   * @maxLength 32
   */
  nature: string;

  /**
   * The un-encoded string of data. The format of the content depends on the EncodingMethod field.
   * @maxLength 512
   */
  plain_data: string;

  /**
   * Blob of signed data, base64 encoded. The format of the content depends on the EncodingMethod
   * field.
   * @maxLength 5000
   */
  signed_data: string;
}
