import type { PriceComponent } from './PriceComponent.interface';
import type { TariffRestrictions } from './TariffRestrictions.interface';

/**
 * The TariffElement class.
 *
 * @see OCPI 2.2.1 - mod_tariffs - TariffElement class
 */
export interface TariffElement {
  /**
   * List of price components that describe the pricing of a tariff.
   */
  price_components: PriceComponent[];

  /**
   * Restrictions that describe the applicability of a tariff.
   */
  restrictions?: TariffRestrictions;
}
