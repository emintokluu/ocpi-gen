import type { AdditionalGeoLocation } from './AdditionalGeoLocation.interface';
import type { BusinessDetails } from './BusinessDetails.interface';
import type { DisplayText } from './DisplayText.interface';
import type { EVSE } from './EVSE.interface';
import type { EnergyMix } from './EnergyMix.interface';
import { Facility } from '../enums/Facility.enum';
import type { GeoLocation } from './GeoLocation.interface';
import type { Hours } from './Hours.interface';
import type { Image } from './Image.interface';
import { ParkingType } from '../enums/ParkingType.enum';
import type { PublishTokenType } from './PublishTokenType.interface';

/**
 * The _Location_ object describes the location and its properties where a group of EVSEs that
 * belong together are installed. Typically, the _Location_ object is the exact location of the
 * group of EVSEs, but it can also be the entrance of a parking garage which contains these EVSEs.
 * The exact way to reach each EVSE can be further specified by its own properties. Locations may
 * be shown in apps or on websites etc. when the flag: `publish` is set to `true`. Locations that
 * have this flag set to `false` SHALL not be shown in an app or on a website etc. unless it is to
 * the owner of a Token in the `publish_allowed_to` list. Even parties like NSP or eMSP that do not
 * 'own' this Token MAY show this location on an app or website, but only to the owner of that
 * Token. If the user of their app/website has provided information about his/her Token, And that
 * information matches all the fields of one of the PublishToken tokens in the list, then they are
 * allowed to show this location to their user. It is not allowed in OCPI to use a Token that is
 * not 'owned' by the eMSP itself to start a charging session.
 *
 * @see OCPI 2.2.1 - mod_locations - Location Object
 */
export interface Location {
  /**
   * ISO-3166 alpha-2 country code of the CPO that 'owns' this Location.
   * @maxLength 2
   */
  country_code: string;

  /**
   * ID of the CPO that 'owns' this Location (following the ISO-15118 standard).
   * @maxLength 3
   */
  party_id: string;

  /**
   * Uniquely identifies the location within the CPOs platform (and suboperator platforms). This
   * field can never be changed, modified or renamed.
   * @maxLength 36
   */
  id: string;

  /**
   * Defines if a Location may be published on an website or app etc. When this is set to `false`,
   * only tokens identified in the field: `publish_allowed_to` are allowed to be shown this Location.
   * When the same location has EVSEs that may be published and may not be published, two 'Locations'
   * should be created.
   */
  publish: boolean;

  /**
   * This field may only be used when the `publish` field is set to `false`. Only owners of Tokens
   * that match all the set fields of one PublishToken in the list are allowed to be shown this
   * location.
   */
  publish_allowed_to?: PublishTokenType[];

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
   * State or province of the location, only to be used when relevant.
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
   * Geographical location of related points relevant to the user.
   */
  related_locations?: AdditionalGeoLocation[];

  /**
   * The general type of parking at the charge point location.
   */
  parking_type?: ParkingType;

  /**
   * List of EVSEs that belong to this Location.
   */
  evses?: EVSE[];

  /**
   * Human-readable directions on how to reach the location.
   */
  directions?: DisplayText[];

  /**
   * Information of the operator. When not specified, the information retrieved from the Credentials
   * module, selected by the `country_code` and `party_id` of this Location, should be used instead.
   */
  operator?: BusinessDetails;

  /**
   * Information of the suboperator if available.
   */
  suboperator?: BusinessDetails;

  /**
   * Information of the owner if available.
   */
  owner?: BusinessDetails;

  /**
   * Optional list of facilities this charging location directly belongs to.
   */
  facilities?: Facility[];

  /**
   * One of IANA tzdata's TZ-values representing the time zone of the location. Examples:
   * "Europe/Oslo", "Europe/Zurich". (http://www.iana.org/time-zones[http://www.iana.org/time-zones])
   * @maxLength 255
   */
  time_zone: string;

  /**
   * The times when the EVSEs at the location can be accessed for charging.
   */
  opening_times?: Hours;

  /**
   * Indicates if the EVSEs are still charging outside the opening hours of the location. E.g. when
   * the parking garage closes its barriers over night, is it allowed to charge till the next
   * morning? Default: *true*
   */
  charging_when_closed?: boolean;

  /**
   * Links to images related to the location such as photos or logos.
   */
  images?: Image[];

  /**
   * Details on the energy supplied at this location.
   */
  energy_mix?: EnergyMix;

  /**
   * Timestamp when this Location or one of its EVSEs or Connectors were last updated (or created).
   */
  last_updated: string;
}
