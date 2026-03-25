import { ConnectorFormat } from '../enums/ConnectorFormat.enum';
import { ConnectorType } from '../enums/ConnectorType.enum';
import { PowerType } from '../enums/PowerType.enum';

/**
 * A _Connector_ is the _socket_ or _cable and plug_ available for the EV to use. A single EVSE may
 * provide multiple Connectors but only one of them can be in use at the same time. A Connector
 * always belongs to an EVSE object.
 *
 * @see OCPI 2.2.1 - mod_locations - Connector Object
 */
export interface Connector {
  /**
   * Identifier of the Connector within the EVSE. Two Connectors may have the same id as long as they
   * do not belong to the same _EVSE_ object.
   * @maxLength 36
   */
  id: string;

  /**
   * The standard of the installed connector.
   */
  standard: ConnectorType;

  /**
   * The format (socket/cable) of the installed connector.
   */
  format: ConnectorFormat;

  power_type: PowerType;

  /**
   * Maximum voltage of the connector (line to neutral for AC_3_PHASE), in volt [V]. For example: DC
   * Chargers might vary the voltage during charging when battery almost full.
   */
  max_voltage: number;

  /**
   * Maximum amperage of the connector, in ampere [A].
   */
  max_amperage: number;

  /**
   * Maximum electric power that can be delivered by this connector, in Watts (W). When the maximum
   * electric power is lower than the calculated value from `voltage` and `amperage`, this value
   * should be set. For example: A DC Charge Point which can delivers up to 920V and up to 400A can
   * be limited to a maximum of 150kW (max_electric_power = 150000). Depending on the car, it may
   * supply max voltage or current, but not both at the same time. For AC Charge Points, the amount
   * of phases used can also have influence on the maximum power.
   */
  max_electric_power?: number;

  /**
   * Identifiers of the currently valid charging tariffs. Multiple tariffs are possible, but only one
   * of each Tariff.type can be active at the same time. Tariffs with the same type are only allowed
   * if they are not active at the same time: start_date_time and end_date_time period not
   * overlapping. When preference-based smart charging is supported, one tariff for every possible
   * ProfileType should be provided. These tell the user about the options they have at this
   * Connector, and what the tariff is for every option. For a "free of charge" tariff, this field
   * should be set and point to a defined "free of charge" tariff.
   * @maxLength 36
   */
  tariff_ids?: string[];

  /**
   * URL to the operator's terms and conditions.
   */
  terms_and_conditions?: string;

  /**
   * Timestamp when this Connector was last updated (or created).
   */
  last_updated: string;
}
