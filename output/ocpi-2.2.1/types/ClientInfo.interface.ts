import { ConnectionStatus } from '../enums/ConnectionStatus.enum';
import { Role } from '../enums/Role.enum';

/**
 * The ClientInfo Object.
 *
 * @see OCPI 2.2.1 - mod_hub - ClientInfo Object
 */
export interface ClientInfo {
  /**
   * CPO or eMSP ID of this party (following the 15118 ISO standard), as used in the credentials
   * exchange.
   * @maxLength 3
   */
  party_id: string;

  /**
   * Country code of the country this party is operating in, as used in the credentials exchange.
   * @maxLength 2
   */
  country_code: string;

  /**
   * The role of the connected party.
   */
  role: Role;

  /**
   * Status of the connection to the party.
   */
  status: ConnectionStatus;

  /**
   * Timestamp when this ClientInfo object was last updated.
   */
  last_updated: string;
}
