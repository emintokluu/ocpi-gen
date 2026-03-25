/**
 * The Module identifiers for each endpoint are described in the beginning of each _Module_
 * chapter. The following table contains the list of modules in this version of OCPI. Most modules
 * (except Credentials & Registration) are optional, but there might be dependencies between
 * modules. If there are dependencies between modules, it will be mentioned in the affected module
 * description.
 *
 * @see OCPI 2.2.1 - version_information - ModuleID enum
 */
export enum ModuleID {
  /** cdrs */
  cdrs = 'cdrs',

  /** chargingprofiles */
  chargingprofiles = 'chargingprofiles',

  /** commands */
  commands = 'commands',

  /** Required for all implementations. + The `role` field has no function for this module. */
  credentials = 'credentials',

  /** hubclientinfo */
  hubclientinfo = 'hubclientinfo',

  /** locations */
  locations = 'locations',

  /** sessions */
  sessions = 'sessions',

  /** tariffs */
  tariffs = 'tariffs',

  /** tokens */
  tokens = 'tokens',
}
