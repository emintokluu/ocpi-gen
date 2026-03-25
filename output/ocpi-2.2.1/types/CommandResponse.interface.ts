import { CommandResponseType } from '../enums/CommandResponseType.enum';
import type { DisplayText } from './DisplayText.interface';

/**
 * The CommandResponse object is send in the HTTP response body. Because OCPI does not
 * allow/require retries, it could happen that the asynchronous result url given by the eMSP is
 * never successfully called. The eMSP might have had a glitch, HTTP 500 returned, was offline for
 * a moment etc. For the eMSP to be able to give a quick as possible response to another system or
 * driver app. It is important for the eMSP to know the timeout on a certain command.
 *
 * @see OCPI 2.2.1 - mod_commands - CommandResponse Object
 */
export interface CommandResponse {
  /**
   * Response from the CPO on the command request.
   */
  result: CommandResponseType;

  /**
   * Timeout for this command in seconds. When the Result is not received within this timeout, the
   * eMSP can assume that the message might never be send.
   */
  timeout: number;

  /**
   * Human-readable description of the result (if one can be provided), multiple languages can be
   * provided.
   */
  message?: DisplayText[];
}
