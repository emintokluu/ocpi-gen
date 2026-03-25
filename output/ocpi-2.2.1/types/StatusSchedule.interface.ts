import { Status } from '../enums/Status.enum';

/**
 * This type is used to schedule status periods in the future. The eMSP can provide this
 * information to the EV user for trip planning purposes. A period MAY have no end. Example: "This
 * station will be running as of tomorrow. Today it is still planned and under construction."
 *
 * @remarks
 * The scheduled status is purely informational. When the status actually changes, the CPO must
 * push an update to the EVSEs `status` field itself.
 *
 * @see OCPI 2.2.1 - mod_locations - StatusSchedule class
 */
export interface StatusSchedule {
  /**
   * Begin of the scheduled period.
   */
  period_begin: string;

  /**
   * End of the scheduled period, if known.
   */
  period_end?: string;

  /**
   * Status value during the scheduled period.
   */
  status: Status;
}
