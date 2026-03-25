import type { CdrDimension } from './CdrDimension.interface';

/**
 * A Charging Period consists of a start timestamp and a list of possible values that influence
 * this period, for example: amount of energy charged this period, maximum current during this
 * period etc.
 *
 * @see OCPI 2.2.1 - mod_cdrs - ChargingPeriod class
 */
export interface ChargingPeriod {
  /**
   * Start timestamp of the charging period. A period ends when the next period starts. The last
   * period ends when the session ends.
   */
  start_date_time: string;

  /**
   * List of relevant values for this charging period.
   */
  dimensions: CdrDimension[];

  /**
   * Unique identifier of the Tariff that is relevant for this Charging Period. If not provided, no
   * Tariff is relevant during this period.
   * @maxLength 36
   */
  tariff_id?: string;
}
