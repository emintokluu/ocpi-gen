import type { BusinessDetails } from './BusinessDetails.interface';
import { Role } from '../enums/Role.enum';

/**
 * The CredentialsRole class.
 *
 * @see OCPI 2.2.1 - credentials_credentials - CredentialsRole class
 */
export interface CredentialsRole {
  /**
   * Type of role.
   */
  role: Role;

  /**
   * Details of this party.
   */
  business_details: BusinessDetails;

  /**
   * CPO, eMSP (or other role) ID of this party (following the ISO-15118 standard).
   * @maxLength 3
   */
  party_id: string;

  /**
   * ISO-3166 alpha-2 country code of the country this party is operating in.
   * @maxLength 2
   */
  country_code: string;
}
