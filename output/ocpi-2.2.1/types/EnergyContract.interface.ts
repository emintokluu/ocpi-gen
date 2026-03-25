/**
 * Information about a energy contract that belongs to a Token so a driver could use his/her own
 * energy contract when charging at a Charge Point.
 *
 * @see OCPI 2.2.1 - mod_tokens - EnergyContract class
 */
export interface EnergyContract {
  /**
   * Name of the energy supplier for this token.
   * @maxLength 64
   */
  supplier_name: string;

  /**
   * Contract ID at the energy supplier, that belongs to the owner of this token.
   * @maxLength 64
   */
  contract_id?: string;
}
