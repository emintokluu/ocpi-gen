/**
 * The UnlockConnector Object.
 *
 * @see OCPI 2.2.1 - mod_commands - UnlockConnector Object
 */
export interface UnlockConnector {
  /**
   * URL that the CommandResult POST should be sent to. This URL might contain an unique ID to be
   * able to distinguish between UnlockConnector requests.
   */
  response_url: string;

  /**
   * Location.id of the Location (belonging to the CPO this request is send to) of which it is
   * requested to unlock the connector.
   * @maxLength 36
   */
  location_id: string;

  /**
   * EVSE.uid of the EVSE of this Location of which it is requested to unlock the connector.
   * @maxLength 36
   */
  evse_uid: string;

  /**
   * Connector.id of the Connector of this Location of which it is requested to unlock.
   * @maxLength 36
   */
  connector_id: string;
}
