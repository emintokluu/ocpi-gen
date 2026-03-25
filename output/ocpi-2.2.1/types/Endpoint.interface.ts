import { InterfaceRole } from '../enums/InterfaceRole.enum';
import { ModuleID } from '../enums/ModuleID.enum';

/**
 * The Endpoint class.
 *
 * @remarks
 * for the `credentials` module, the role is not relevant as this module is the same for all
 * roles.
 *
 * @see OCPI 2.2.1 - version_information - Endpoint class
 */
export interface Endpoint {
  /**
   * Endpoint identifier.
   */
  identifier: ModuleID;

  /**
   * Interface role this endpoint implements.
   */
  role: InterfaceRole;

  /**
   * URL to the endpoint.
   */
  url: string;
}
