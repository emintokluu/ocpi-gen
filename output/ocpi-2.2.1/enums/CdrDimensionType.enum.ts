/**
 * This enumeration contains allowed values for CdrDimensions, which are used to define dimensions
 * of ChargingPeriods in both `CDRs` and `Sessions`. Some of these values are not useful for
 * `CDRs`, and SHALL therefor only be used in `Sessions`, these are marked in the column: Session
 * Only
 *
 * @remarks
 * OCPI makes it possible to provide SoC in the Session object.
 *
 * @see OCPI 2.2.1 - mod_cdrs - CdrDimensionType enum
 */
export enum CdrDimensionType {
  /** Y */
  CURRENT = 'CURRENT',

  /** ENERGY */
  ENERGY = 'ENERGY',

  /** Y */
  ENERGY_EXPORT = 'ENERGY_EXPORT',

  /** Y */
  ENERGY_IMPORT = 'ENERGY_IMPORT',

  /** MAX_CURRENT */
  MAX_CURRENT = 'MAX_CURRENT',

  /** MIN_CURRENT */
  MIN_CURRENT = 'MIN_CURRENT',

  /** MAX_POWER */
  MAX_POWER = 'MAX_POWER',

  /** MIN_POWER */
  MIN_POWER = 'MIN_POWER',

  /** PARKING_TIME */
  PARKING_TIME = 'PARKING_TIME',

  /** Y */
  POWER = 'POWER',

  /** RESERVATION_TIME */
  RESERVATION_TIME = 'RESERVATION_TIME',

  /** Y */
  STATE_OF_CHARGE = 'STATE_OF_CHARGE',

  /** TIME */
  TIME = 'TIME',
}
