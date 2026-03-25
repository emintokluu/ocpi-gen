import type { EnergySource } from './EnergySource.interface';
import type { EnvironmentalImpact } from './EnvironmentalImpact.interface';

/**
 * This type is used to specify the energy mix and environmental impact of the supplied energy at a
 * location or in a tariff.
 *
 * @see OCPI 2.2.1 - mod_locations - EnergyMix class
 */
export interface EnergyMix {
  /**
   * True if 100% from regenerative sources. (CO2 and nuclear waste is zero)
   */
  is_green_energy: boolean;

  /**
   * Key-value pairs (enum percentage) of energy sources of this location's tariff.
   */
  energy_sources?: EnergySource[];

  /**
   * Key-value pairs (enum percentage) of nuclear waste and CO2 exhaust of this location's tariff.
   */
  environ_impact?: EnvironmentalImpact[];

  /**
   * Name of the energy supplier, delivering the energy for this location or tariff.*
   * @maxLength 64
   */
  supplier_name?: string;

  /**
   * Name of the energy suppliers product/tariff plan used at this location.*
   * @maxLength 64
   */
  energy_product_name?: string;
}
