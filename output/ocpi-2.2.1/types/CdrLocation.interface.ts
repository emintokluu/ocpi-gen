import { ConnectorFormat } from '../enums/ConnectorFormat.enum';
import { ConnectorType } from '../enums/ConnectorType.enum';
import type { GeoLocation } from './GeoLocation.interface';
import { PowerType } from '../enums/PowerType.enum';

/**
 * The _CdrLocation_ class contains only the relevant information from the Location object that is
 * needed in a CDR.
 *
 * @see OCPI 2.2.1 - mod_cdrs - CdrLocation class
 */
export interface CdrLocation {
  /**
   * Uniquely identifies the location within the CPO's platform (and suboperator platforms). This
   * field can never be changed, modified or renamed.
   * @maxLength 36
   */
  id: string;

  /**
   * Display name of the location.
   * @maxLength 255
   */
  name?: string;

  /**
   * Street/block name and house number if available.
   * @maxLength 45
   */
  address: string;

  /**
   * City or town.
   * @maxLength 45
   */
  city: string;

  /**
   * Postal code of the location, may only be omitted when the location has no postal code: in some
   * countries charging locations at highways don't have postal codes.
   * @maxLength 10
   */
  postal_code?: string;

  /**
   * State    only to be used when relevant.
   * @maxLength 20
   */
  state?: string;

  /**
   * ISO 3166-1 alpha-3 code for the country of this location.
   * @maxLength 3
   */
  country: string;

  /**
   * Coordinates of the location.
   */
  coordinates: GeoLocation;

  /**
   * Uniquely identifies the EVSE within the CPO's platform (and suboperator platforms). For example
   * a database unique ID or the actual _EVSE ID_. This field can never be changed, modified or
   * renamed. This is the _technical_ identification of the EVSE, not to be used as _human readable_
   * identification, use the field: `evse_id` for that. Allowed to be set to: `#NA` when this CDR is
   * created for a reservation that never resulted in a charging session.
   * @maxLength 36
   */
  evse_uid: string;

  /**
   * Compliant with the following specification for EVSE ID from "eMI3 standard version V1.0"
   * (http://emi3group.com/documents-links/[http://emi3group.com/documents-links/]) "Part 2: business
   * objects.". Allowed to be set to: `#NA` when this CDR is created for a reservation that never
   * resulted in a charging session.
   * @maxLength 48
   */
  evse_id: string;

  /**
   * Identifier of the connector within the EVSE. Allowed to be set to: `#NA` when this CDR is
   * created for a reservation that never resulted in a charging session.
   * @maxLength 36
   */
  connector_id: string;

  /**
   * The standard of the installed connector. When this CDR is created for a reservation that never
   * resulted in a charging session, this field can be set to any value and should be ignored by the
   * Receiver.
   */
  connector_standard: ConnectorType;

  /**
   * The format (socket/cable) of the installed connector. When this CDR is created for a reservation
   * that never resulted in a charging session, this field can be set to any value and should be
   * ignored by the Receiver.
   */
  connector_format: ConnectorFormat;

  /**
   * When this CDR is created for a reservation that never resulted in a charging session, this field
   * can be set to any value and should be ignored by the Receiver.
   */
  connector_power_type: PowerType;
}
