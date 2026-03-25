import { AllowedType } from '../enums/AllowedType.enum';
import type { DisplayText } from './DisplayText.interface';
import type { LocationReferences } from './LocationReferences.interface';
import type { Token } from './Token.interface';

/**
 * The AuthorizationInfo Object.
 *
 * @see OCPI 2.2.1 - mod_tokens - AuthorizationInfo Object
 */
export interface AuthorizationInfo {
  /**
   * Status of the Token, and whether charging is allowed at the optionally given location.
   */
  allowed: AllowedType;

  /**
   * The complete Token object for which this authorization was requested.
   */
  token: Token;

  /**
   * Optional reference to the location if it was included in the request, and if the EV driver is
   * allowed to charge at that location. Only the EVSEs the EV driver is allowed to charge at are
   * returned.
   */
  location?: LocationReferences;

  /**
   * Reference to the authorization given by the eMSP, when given, this reference will be provided in
   * the relevant Session and/or CDR.
   * @maxLength 36
   */
  authorization_reference?: string;

  /**
   * Optional display text, additional information to the EV driver.
   */
  info?: DisplayText;
}
