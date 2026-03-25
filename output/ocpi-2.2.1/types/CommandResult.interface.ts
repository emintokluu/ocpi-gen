import { CommandResultType } from '../enums/CommandResultType.enum';
import type { DisplayText } from './DisplayText.interface';

/**
 * The CommandResult Object.
 *
 * @see OCPI 2.2.1 - mod_commands - CommandResult Object
 */
export interface CommandResult {
  /**
   * Result of the command request as sent by the Charge Point to the CPO.
   */
  result: CommandResultType;

  /**
   * Human-readable description of the reason (if one can be provided), multiple languages can be
   * provided.
   */
  message?: DisplayText[];
}
