import { EnergySourceCategory } from '../enums/EnergySourceCategory.enum';

/**
 * Key-value pairs (enum percentage) of energy sources. All given values of all categories should
 * add up to 100 percent.
 *
 * @see OCPI 2.2.1 - mod_locations - EnergySource class
 */
export interface EnergySource {
  /**
   * The type of energy source.
   */
  source: EnergySourceCategory;

  /**
   * Percentage of this source (0-100) in the mix.
   */
  percentage: number;
}
