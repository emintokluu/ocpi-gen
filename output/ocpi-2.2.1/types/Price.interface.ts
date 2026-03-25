/**
 * The Price class.
 *
 * @see OCPI 2.2.1 - types_price - Price class
 */
export interface Price {
  /**
   * Price/Cost excluding VAT.
   */
  excl_vat: number;

  /**
   * Price/Cost including VAT.
   */
  incl_vat?: number;
}
