import type { SignedValue } from './SignedValue.interface';

/**
 * This class contains all the information of the signed data. Which encoding method is used, if
 * needed, the public key and a list of signed values.
 *
 * @remarks
 * For the German Eichrecht, different solutions are used,
 *
 * @see OCPI 2.2.1 - mod_cdrs - SignedData class
 */
export interface SignedData {
  /**
   * The name of the encoding used in the SignedData field. This is the name given to the encoding by
   * a company or group of companies. See note below.
   * @maxLength 36
   */
  encoding_method: string;

  /**
   * Version of the EncodingMethod (when applicable)
   */
  encoding_method_version?: number;

  /**
   * Public key used to sign the data, base64 encoded.
   * @maxLength 512
   */
  public_key?: string;

  /**
   * One or more signed values.
   */
  signed_values: SignedValue[];

  /**
   * URL that can be shown to an EV driver. This URL gives the EV driver the possibility to check the
   * signed data from a charging session.
   * @maxLength 512
   */
  url?: string;
}
