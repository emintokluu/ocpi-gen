import { VersionNumber } from '../enums/VersionNumber.enum';

/**
 * The Version class.
 *
 * @remarks
 * OCPI 2.2 introduced the role field in the version details.
 *
 * @see OCPI 2.2.1 - version_information - Version class
 */
export interface Version {
  /**
   * The version number.
   */
  version: VersionNumber;

  /**
   * URL to the endpoint containing version specific information.
   */
  url: string;
}
