import type { CredentialsRole } from './CredentialsRole.interface';

/**
 * The Credentials Object.
 *
 * @see OCPI 2.2.1 - credentials_credentials - Credentials Object
 */
export interface Credentials {
  /**
   * Case Sensitive, ASCII only. The credentials token for the other party to authenticate in your
   * system. Not encoded in Base64 or any other encoding.
   * @maxLength 64
   */
  token: string;

  /**
   * The URL to your API versions endpoint.
   */
  url: string;

  /**
   * List of the roles this party provides.
   */
  roles: CredentialsRole[];
}
