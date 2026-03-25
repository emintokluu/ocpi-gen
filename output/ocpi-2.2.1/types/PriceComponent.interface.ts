/**
 * The PriceComponent class.
 *
 * @remarks
 * `step_size`: depends on the `type` and every `type` (except `FLAT`) defines a `step_size`
 * multiplier, which is the size of every _step_ for that `type` in the given unit. For more
 * information about how `step_size` impacts the calculation of the cost of charging see:
 * <<mod_cdrs.asciidoc#mod_cdrs_step_size,CDR object description>> Take into account that using
 * `step_size` can be confusing for customers/drivers.
 *
 * @see OCPI 2.2.1 - mod_tariffs - PriceComponent class
 */
export interface PriceComponent {
  /**
   * Price per unit (excl. VAT) for this tariff dimension.
   */
  price: number;

  /**
   * Applicable VAT percentage for this tariff dimension. If omitted, no VAT is applicable. Not
   * providing a VAT is different from 0% VAT, which would be a value of 0.0 here.
   */
  vat?: number;

  /**
   * Minimum amount to be billed. This unit will be billed in this `step_size` blocks. Amounts that
   * are less then this `step_size` are rounded up to the given `step_size`. For example: if `type`
   * is `TIME` and `step_size` has a value of `300`, then time will be billed in blocks of 5 minutes.
   * If 6 minutes were used, 10 minutes (2 blocks of `step_size`) will be billed.
   */
  step_size: number;
}
