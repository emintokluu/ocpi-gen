import { Capability } from '../enums/Capability.enum';
import type { Connector } from './Connector.interface';
import type { DisplayText } from './DisplayText.interface';
import type { GeoLocation } from './GeoLocation.interface';
import type { Image } from './Image.interface';
import { ParkingRestriction } from '../enums/ParkingRestriction.enum';
import { Status } from '../enums/Status.enum';
import type { StatusSchedule } from './StatusSchedule.interface';

/**
 * The _EVSE_ object describes the part that controls the power supply to a single EV in a single
 * session. It always belongs to a Location object. The object only contains directions to get from
 * the location itself to the EVSE (i.e. _floor_, _physical_reference_ or _directions_). When the
 * directional properties of an EVSE are insufficient to reach the EVSE from the _Location_ point,
 * then it typically indicates that the EVSE should be put in a different _Location_ object
 * (sometimes with the same address but with different coordinates/directions). An _EVSE_ object
 * has a list of Connectors which can not be used simultaneously: only one connector per EVSE can
 * be used at the time.
 *
 * @remarks
 * OCPP 1.x does not have good support for Charge Points that have multiple connectors per EVSE.
 *
 * @see OCPI 2.2.1 - mod_locations - EVSE Object
 */
export interface EVSE {
  /**
   * Uniquely identifies the EVSE within the CPOs platform (and suboperator platforms). For example a
   * database ID or the actual "EVSE ID". This field can never be changed, modified or renamed. This
   * is the 'technical' identification of the EVSE, not to be used as 'human readable'
   * identification, use the field `evse_id` for that. This field is named `uid` instead of `id`,
   * because `id` could be confused with `evse_id` which is an eMI3 defined field.
   * @maxLength 36
   */
  uid: string;

  /**
   * Compliant with the following specification for EVSE ID from "eMI3 standard version V1.0"
   * (http://emi3group.com/documents-links/[http://emi3group.com/documents-links/]) "Part 2: business
   * objects." Optional because: if an `evse_id` is to be re-used in the real world, the `evse_id`
   * can be removed from an EVSE object if the `status` is set to `REMOVED`.
   * @maxLength 48
   */
  evse_id?: string;

  /**
   * Indicates the current status of the EVSE.
   */
  status: Status;

  /**
   * Indicates a planned status update of the EVSE.
   */
  status_schedule?: StatusSchedule[];

  /**
   * List of functionalities that the EVSE is capable of.
   */
  capabilities?: Capability[];

  /**
   * List of available connectors on the EVSE.
   */
  connectors: Connector[];

  /**
   * Level on which the Charge Point is located (in garage buildings) in the locally displayed
   * numbering scheme.
   * @maxLength 4
   */
  floor_level?: string;

  /**
   * Coordinates of the EVSE.
   */
  coordinates?: GeoLocation;

  /**
   * A number/string printed on the outside of the EVSE for visual identification.
   * @maxLength 16
   */
  physical_reference?: string;

  /**
   * Multi-language human-readable directions when more detailed information on how to reach the EVSE
   * from the _Location_ is required.
   */
  directions?: DisplayText[];

  /**
   * The restrictions that apply to the parking spot.
   */
  parking_restrictions?: ParkingRestriction[];

  /**
   * Links to images related to the EVSE such as photos or logos.
   */
  images?: Image[];

  /**
   * Timestamp when this EVSE or one of its Connectors was last updated (or created).
   */
  last_updated: string;
}
