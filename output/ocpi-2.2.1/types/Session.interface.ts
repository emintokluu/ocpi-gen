import { AuthMethod } from '../enums/AuthMethod.enum';
import type { CdrToken } from './CdrToken.interface';
import type { ChargingPeriod } from './ChargingPeriod.interface';
import type { Price } from './Price.interface';
import { SessionStatus } from '../enums/SessionStatus.enum';

/**
 * The Session object describes one charging session. That doesn't mean it is required that energy
 * has been transferred between EV and the Charge Point. It is possible that the EV never took
 * energy from the Charge Point because it was instructed not to take energy by the driver. But as
 * the EV was connected to the Charge Point, some form of start tariff, park tariff or reservation
 * cost might be relevant. It is recommended to add enough `ChargingPeriods` to a Session so that
 * the eMSP is able to provide feedback to the EV driver about the progress of the charging
 * session. The ideal amount of transmitted Charging Periods depends on the charging speed. The
 * Charging Periods should be sufficient for useful feedback but they should not generate too much
 * unneeded traffic either. How many Charging Periods are transmitted is left to the CPO to decide.
 * The following are just some points to consider: - Adding a new Charging Period every minute for
 * an AC charging session can be too much as it will yield 180 Charging Periods for an (assumed to
 * be) average 3h session. - A new Charging Period every 30 minutes for a DC fast charging session
 * is not enough as it will yield only one Charging Period for an (assumed to be) average 30min
 * session. It is also recommended to add Charging Periods for all moments that are relevant for
 * the Tariff changes, see CDR object description for more information. For more information about
 * how `step_size` impacts the calculation of the cost of charging also see the CDR object
 * description.
 *
 * @remarks
 * Although OCPI supports such pricing mechanisms, local laws might not allow this. Different
 * `authorization_reference` values might happen when for example a
 * <<mod_commands.asciidoc#mod_commands_reservenow_object,ReserveNow>> had a different
 *
 * @see OCPI 2.2.1 - mod_sessions - Session Object
 */
export interface Session {
  /**
   * ISO-3166 alpha-2 country code of the CPO that 'owns' this Session.
   * @maxLength 2
   */
  country_code: string;

  /**
   * ID of the CPO that 'owns' this Session (following the ISO-15118 standard).
   * @maxLength 3
   */
  party_id: string;

  /**
   * The unique id that identifies the charging session in the CPO platform.
   * @maxLength 36
   */
  id: string;

  /**
   * The timestamp when the session became ACTIVE in the Charge Point. When the session is still
   * PENDING, this field SHALL be set to the time the Session was created at the Charge Point. When a
   * Session goes from PENDING to ACTIVE, this field SHALL be updated to the moment the Session went
   * to ACTIVE in the Charge Point.
   */
  start_date_time: string;

  /**
   * The timestamp when the session was completed/finished, charging might have finished before the
   * session ends, for example: EV is full, but parking cost also has to be paid.
   */
  end_date_time?: string;

  /**
   * How many kWh were charged.
   */
  kwh: number;

  /**
   * Token used to start this charging session, including all the relevant information to identify
   * the unique token.
   */
  cdr_token: CdrToken;

  /**
   * Method used for authentication. This might change during a session, for example when the session
   * was started with a reservation: ReserveNow: `COMMAND`. When the driver arrives and starts
   * charging using a Token that is whitelisted: `WHITELIST`.
   */
  auth_method: AuthMethod;

  /**
   * Reference to the authorization given by the eMSP. When the eMSP provided an
   * `authorization_reference` in either: real-time authorization, StartSession or ReserveNow this
   * field SHALL contain the same value. When different `authorization_reference` values have been
   * given by the eMSP that are relevant to this Session, the last given value SHALL be used here.
   * @maxLength 36
   */
  authorization_reference?: string;

  /**
   * Location.id of the Location object of this CPO, on which the charging session is/was happening.
   * @maxLength 36
   */
  location_id: string;

  /**
   * EVSE.uid of the EVSE of this Location on which the charging session is/was happening. Allowed to
   * be set to: `#NA` when this session is created for a reservation, but no EVSE yet assigned to the
   * driver.
   * @maxLength 36
   */
  evse_uid: string;

  /**
   * Connector.id of the Connector of this Location where the charging session is/was happening.
   * Allowed to be set to: `#NA` when this session is created for a reservation, but no connector yet
   * assigned to the driver.
   * @maxLength 36
   */
  connector_id: string;

  /**
   * Optional identification of the kWh meter.
   * @maxLength 255
   */
  meter_id?: string;

  /**
   * ISO 4217 code of the currency used for this session.
   * @maxLength 3
   */
  currency: string;

  /**
   * An optional list of Charging Periods that can be used to calculate and verify the total cost.
   */
  charging_periods?: ChargingPeriod[];

  /**
   * The total cost of the session in the specified currency. This is the price that the eMSP will
   * have to pay to the CPO. A total_cost of 0.00 means free of charge. When omitted, i.e. no price
   * information is given in the Session object, it does not imply the session is/was free of charge.
   */
  total_cost?: Price;

  /**
   * The status of the session.
   */
  status: SessionStatus;

  /**
   * Timestamp when this Session was last updated (or created).
   */
  last_updated: string;
}
