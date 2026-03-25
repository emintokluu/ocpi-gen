import { EnvironmentalImpactCategory } from '../enums/EnvironmentalImpactCategory.enum';

/**
 * Amount of waste produced/emitted per kWh.
 *
 * @see OCPI 2.2.1 - mod_locations - EnvironmentalImpact class
 */
export interface EnvironmentalImpact {
  /**
   * The environmental impact category of this value.
   */
  category: EnvironmentalImpactCategory;

  /**
   * Amount of this portion in g/kWh.
   */
  amount: number;
}
