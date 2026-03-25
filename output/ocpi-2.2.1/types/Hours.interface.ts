import type { ExceptionalPeriod } from './ExceptionalPeriod.interface';
import type { RegularHours } from './RegularHours.interface';

/**
 * Opening and access hours of the location.
 *
 * @see OCPI 2.2.1 - mod_locations - Hours class
 */
export interface Hours {
  /**
   * True to represent 24 hours a day and 7 days a week, except the given exceptions.
   */
  twentyfourseven: boolean;

  /**
   * Regular hours, weekday-based. Only to be used if `twentyfourseven=false`, then this field needs
   * to contain at least one RegularHours object.
   */
  regular_hours?: RegularHours[];

  /**
   * Exceptions for specified calendar dates, time-range based. Periods the station is
   * operating/accessible. Additional to `regular_hours`. May overlap regular rules.
   */
  exceptional_openings?: ExceptionalPeriod[];

  /**
   * Exceptions for specified calendar dates, time-range based. Periods the station is not
   * operating/accessible. Overwriting `regular_hours` and `exceptional_openings`. Should not overlap
   * `exceptional_openings`.
   */
  exceptional_closings?: ExceptionalPeriod[];
}
