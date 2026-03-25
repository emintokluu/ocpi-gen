/**
 * Categories of environmental impact values.
 *
 * @see OCPI 2.2.1 - mod_locations - EnvironmentalImpactCategory enum
 */
export enum EnvironmentalImpactCategory {
  /** Produced nuclear waste in grams per kilowatthour. */
  NUCLEAR_WASTE = 'NUCLEAR_WASTE',

  /** Exhausted carbon dioxide in grams per kilowatthour. */
  CARBON_DIOXIDE = 'CARBON_DIOXIDE',
}
