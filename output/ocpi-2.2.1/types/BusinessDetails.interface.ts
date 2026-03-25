import type { Image } from './Image.interface';

/**
 * The BusinessDetails class.
 *
 * @see OCPI 2.2.1 - mod_locations - BusinessDetails class
 */
export interface BusinessDetails {
  /**
   * Name of the operator.
   * @maxLength 100
   */
  name: string;

  /**
   * Link to the operator's website.
   */
  website?: string;

  /**
   * Image link to the operator's logo.
   */
  logo?: Image;
}
