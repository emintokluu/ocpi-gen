/**
 * The AuthMethod enum.
 *
 * @see OCPI 2.2.1 - mod_cdrs - AuthMethod enum
 */
export enum AuthMethod {
  /** Authentication request has been sent to the eMSP. */
  AUTH_REQUEST = 'AUTH_REQUEST',

  /** Command like StartSession or ReserveNow used to start the Session, the Token provided in the Command was used as authorization. */
  COMMAND = 'COMMAND',

  /** Whitelist used for authentication, no request to the eMSP has been performed. */
  WHITELIST = 'WHITELIST',
}
