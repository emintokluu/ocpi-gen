/**
 * The StopSession Object.
 *
 * @see OCPI 2.2.1 - mod_commands - StopSession Object
 */
export interface StopSession {
  /**
   * URL that the CommandResult POST should be sent to. This URL might contain an unique ID to be
   * able to distinguish between StopSession requests.
   */
  response_url: string;

  /**
   * Session.id of the Session that is requested to be stopped.
   * @maxLength 36
   */
  session_id: string;
}
