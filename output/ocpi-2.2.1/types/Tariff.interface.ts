import type { DisplayText } from './DisplayText.interface';
import type { EnergyMix } from './EnergyMix.interface';
import type { Price } from './Price.interface';
import type { TariffElement } from './TariffElement.interface';

/**
 * A Tariff object consists of a list of one or more Tariff Elements, which can be used to create
 * complex Tariff structures. When the list of Tariff Elements contains more than one Element with
 * the same Tariff Dimension (ENERGY/FLAT/TIME etc.), than the first Tariff Element with that
 * Dimension in the list with matching Tariff Restrictions will be used. Only one Tariff per
 * Element type can be active at any point in time, but multiple Tariff Types can be active at
 * once. IE you can have an `ENERGY` element and `TIME` element active at the same time, but only
 * the first valid element of each. When no Tariff Element with a specific Dimension is found for
 * which the Restrictions match, and there is no Tariff Element in the list with the given
 * Dimension without Restrictions, there will be no costs for that Tariff Dimension. It is advised
 * to always add a "default" Tariff Element per Dimension (ENERGY/FLAT/TIME etc.). This can be
 * achieved by adding a Tariff Element without Restrictions after all other occurrences of the same
 * Dimension in the list of Tariff Elements (the order is important). Such a Tariff Element will
 * act as fallback when no other Tariff Element of a specific Dimension matches the relevant
 * parameters (Restrictions). To define a "Free of Charge" tariff in OCPI, a Tariff with `type` =
 * `FLAT` and `price` = `0.00` has to be provided. See: Free of Charge Tariff example
 *
 * @remarks
 * `min_price`: As the VAT might be built up of different parts, there might be situations where
 * minimum cost including VAT is reached earlier or later than the minimum cost excluding VAT.
 * `max_price`: As the VAT might be built up of different parts, there might be situations where
 * maximum cost including VAT is reached earlier or later than the maximum cost excluding VAT.
 * `start_date_time` and `end_date_time`: When the Tariff of a Charge Point (Location) is changed
 * during an ongoing charging session, The fields: `tariff_alt_text` and `tariff_alt_url` may be
 * used separately,
 *
 * @see OCPI 2.2.1 - mod_tariffs - Tariff Object
 */
export interface Tariff {
  /**
   * ISO-3166 alpha-2 country code of the CPO that _owns_ this Tariff.
   * @maxLength 2
   */
  country_code: string;

  /**
   * ID of the CPO that 'owns' this Tariff (following the ISO-15118 standard).
   * @maxLength 3
   */
  party_id: string;

  /**
   * Uniquely identifies the tariff within the CPO's platform (and suboperator platforms).
   * @maxLength 36
   */
  id: string;

  /**
   * ISO-4217 code of the currency of this tariff.
   * @maxLength 3
   */
  currency: string;

  /**
   * List of multi-language alternative tariff info texts.
   */
  tariff_alt_text?: DisplayText[];

  /**
   * URL to a web page that contains an explanation of the tariff information in human readable form.
   */
  tariff_alt_url?: string;

  /**
   * When this field is set, a Charging Session with this tariff will at least cost this amount. This
   * is different from a `FLAT` fee (Start Tariff, Transaction Fee), as a `FLAT` fee is a fixed
   * amount that has to be paid for any Charging Session. A minimum price indicates that when the
   * cost of a Charging Session is lower than this amount, the cost of the Session will be equal to
   * this amount. (Also see note below)
   */
  min_price?: Price;

  /**
   * When this field is set, a Charging Session with this tariff will NOT cost more than this amount.
   * (See note below)
   */
  max_price?: Price;

  /**
   * List of Tariff Elements.
   */
  elements: TariffElement[];

  /**
   * The time when this tariff becomes active, in UTC, `time_zone` field of the Location can be used
   * to convert to local time. Typically used for a new tariff that is already given with the
   * location, before it becomes active. (See note below)
   */
  start_date_time?: string;

  /**
   * The time after which this tariff is no longer valid, in UTC, `time_zone` field if the Location
   * can be used to convert to local time. Typically used when this tariff is going to be replaced
   * with a different tariff in the near future. (See note below)
   */
  end_date_time?: string;

  /**
   * Details on the energy supplied with this tariff.
   */
  energy_mix?: EnergyMix;

  /**
   * Timestamp when this Tariff was last updated (or created).
   */
  last_updated: string;
}
