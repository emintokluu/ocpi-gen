/**
 * Different smart charging profile types.
 *
 * @see OCPI 2.2.1 - mod_sessions - ProfileType enum
 */
export enum ProfileType {
  /** Driver wants to use the cheapest charging profile possible. */
  CHEAP = 'CHEAP',

  /** Driver wants his EV charged as quickly as possible and is willing to pay a premium for this, if needed. */
  FAST = 'FAST',

  /** Driver wants his EV charged with as much regenerative (green) energy as possible. */
  GREEN = 'GREEN',

  /** Driver does not have special preferences. */
  REGULAR = 'REGULAR',
}
