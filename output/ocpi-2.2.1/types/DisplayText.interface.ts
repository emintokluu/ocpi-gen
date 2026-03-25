/**
 * The DisplayText class.
 *
 * @see OCPI 2.2.1 - types_displaytext - DisplayText class
 */
export interface DisplayText {
  /**
   * Language Code ISO 639-1.
   * @maxLength 2
   */
  language: string;

  /**
   * Text to be displayed to a end user. No markup, html etc. allowed.
   * @maxLength 512
   */
  text: string;
}
