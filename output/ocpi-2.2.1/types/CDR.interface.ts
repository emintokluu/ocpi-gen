import { AuthMethod } from '../enums/AuthMethod.enum';
import type { CdrLocation } from './CdrLocation.interface';
import type { CdrToken } from './CdrToken.interface';
import type { ChargingPeriod } from './ChargingPeriod.interface';
import type { Price } from './Price.interface';
import type { SignedData } from './SignedData.interface';
import type { Tariff } from './Tariff.interface';

/**
 * The _CDR_ object describes the charging session and its costs, how these costs are composed,
 * etc. The CDR object is different from the Session object. The Session object is dynamic as it
 * reflects the current state of the charging session. The information is meant to be viewed by the
 * driver while the charging session is ongoing. The CDR on the other hand can be thought of as
 * _sealed_, preserving the information valid at the moment in time the underlying session was
 * started. This is a requirement of the main use case for CDRs, namely invoicing. If e.g. a street
 * is renamed the day after a session took place, the driver should be presented with the name
 * valid at the time the session was started. This guarantees that the CDR will be recognized as
 * correct by the driver and is not going to be contested. The _CDR_ object shall always contain
 * information like Location, EVSE, Tariffs and Token as they were *at the start* of the charging
 * session. ChargingPeriod:* A CPO SHALL at least start (and add) a ChargingPeriod every
 * moment/event that has relevance for the total costs of a CDR. During a charging session,
 * different parameters change all the time, like the amount of energy used, or the time of day.
 * These changes can result in another Tariff Element of the Tariff becoming active. When another
 * Tariff Element becomes active, the CPO SHALL add a new Charging Period with at least all the
 * relevant information for the change to the other Tariff Element. The CPO is allowed to add more
 * _in-between_ Charging Periods to a CDR though. Examples of additional Charging Periods: - When
 * an energy based Tariff changes in price after 17:00. The CPO SHALL start a new Charging Period
 * at 17:00, which contains at least the energy in kWh consumed until 17:00. - When the price of a
 * Tariff is higher when the EV is charging faster than 32A, a new Charging Period SHALL be added
 * the moment the charging power goes over 32A. This may be a moment that is calculated by the CPO,
 * as the Charge Point might not send the information to the CPO, but it can be interpolated by the
 * CPO using the metering information before and after that moment. step_size:* When calculating
 * the cost of a charging session, `step_size` SHALL only be taken into account once per session
 * for the TariffDimensionType `ENERGY` and once for `PARKING_TIME` and `TIME` combined.
 * `step_size` is not taken into account when switching time based paying for charging to paying
 * for parking (charging has stopped but EV still connected). Example: `step_size` for both
 * charging (`TIME`) and parking is 5 minutes. After 21 minutes of charging, the EV is full but
 * remains connected for 7 more minutes. The cost of charging will be calculated based on 21
 * minutes (not 25). The cost of parking will be calculated based on 10 minutes (`step_size` is 5).
 * `step_size` is not taken into account when switching from (for example) one `ENERGY` based
 * tariff element to another. This is also true when switch from one (`TIME`) based tariff element
 * to another (`TIME`) based tariff element, and one `PARKING_TIME` tariff element to another
 * `PARKING_TIME` based tariff element. Example: when charging is more expensive after 17:00. The
 * `step_size` of the tariff before 17:00 will not be used when charging starts before 17:00 and
 * ends after 17:00. Only the `step_size` of the tariff (PriceComponent) after 17:00 is taken into
 * account, for the total of the same amount for the session. The `step_size` for the
 * PriceComponent that is used to calculate the cost of such a 'last' ChargingPeriod SHALL be used.
 * If the `step_size` differs for the different TariffElements, the `step_size` of the last
 * relevant PriceComponent is used. The `step_size` is not taken into account when switching
 * between two Tariffs Example: A driver selects a different Charging Preference `profile_type`
 * during an ongoing charging session, the different profile might have a different tariff. The
 * `step_size` uses the total amount of a certain unit used during a session, not only the last
 * ChargingPeriod. In other words, when charging tariff per kWh of time differs during a session,
 * the total amount of kWh of time is used in calculations with `step_size`. Example: Charging cost
 * 0.20 euro/Wh before 17:00 and 0.27 euro/Wh after 17:00 both have a `step_size` of 500 Wh. If a
 * driver charges 4.3 kWh before 17:00 and 1.1 kWh after 17:00, a total of 5.4 kWh is charged. The
 * `step_size` rounds this up to 5.5 kWh total. It does NOT round the energy used after 17:00 to
 * 1.5 kWh. Example: Charging cost 5 euro/hour before 17:00 and 7 euro/hour after 17:00 both have a
 * `step_size` of 10 minutes. If a driver charges 6 minutes before 17:00 and 22 minutes after
 * 17:00: a total of 28 minutes charging. The `step_size` rounds this up to 30 minutes total, so 24
 * minutes after 17:00 will be billed. It does NOT round the minutes after 17:00 to 30 minutes,
 * which would have made a total of 36 minutes. In the cases that `TIME` and `PARKING_TIME` Tariff
 * Elements are both used, `step_size` is only taken into account for the total parking duration`
 * Example: Charging cost 1.00 euro/hour, parking 2.00 euro/hour both have a `step_size` of 10
 * minutes. If a driver charges 21 minutes, and keeps his EV connected while it is full for another
 * 16 minutes. The step_size rounds the parking duration up to 20 minutes, making it a total of 41
 * minutes. Note that the charging duration is not rounded up, as it is followed by another time
 * base period.
 *
 * @remarks
 * The actual charging duration (energy being transferred between EVSE and EV) of a charging
 * session can be calculated: `total_charging_time = total_time - total_parking_time`. Having
 * both a `credit` and a `credit_reference_id` might seem redundant. Different
 * `authorization_reference` values might happen when for example a
 * <<mod_commands.asciidoc#mod_commands_reservenow_object,ReserveNow>> had a different When no
 * `start_date_time` and/or `end_date_time` is known to the CPO, normally the CPO cannot send the
 * CDR.
 *
 * @see OCPI 2.2.1 - mod_cdrs - CDR Object
 */
export interface CDR {
  /**
   * ISO-3166 alpha-2 country code of the CPO that 'owns' this CDR.
   * @maxLength 2
   */
  country_code: string;

  /**
   * ID of the CPO that 'owns' this CDR (following the ISO-15118 standard).
   * @maxLength 3
   */
  party_id: string;

  /**
   * Uniquely identifies the CDR, the ID SHALL be unique per `country_code`/`party_id` combination.
   * This field is longer than the usual 36 characters to allow for credit CDRs to have something
   * appended to the original ID. Normal (non-credit) CDRs SHALL only have an ID with a maximum
   * length of 36.
   * @maxLength 39
   */
  id: string;

  /**
   * Start timestamp of the charging session, or in-case of a reservation (before the start of a
   * session) the start of the reservation.
   */
  start_date_time: string;

  /**
   * The timestamp when the session was completed/finished, charging might have finished before the
   * session ends, for example: EV is full, but parking cost also has to be paid.
   */
  end_date_time: string;

  /**
   * Unique ID of the Session for which this CDR is sent. Is only allowed to be omitted when the CPO
   * has not implemented the Sessions module or this CDR is the result of a reservation that never
   * became a charging session, thus no OCPI Session.
   * @maxLength 36
   */
  session_id?: string;

  /**
   * Token used to start this charging session, including all the relevant information to identify
   * the unique token.
   */
  cdr_token: CdrToken;

  /**
   * Method used for authentication. Multiple <mod_cdrs_authmethod_enum,AuthMethods>> are possible
   * during a charging sessions, for example when the session was started with a reservation:
   * ReserveNow: `COMMAND`. When the driver arrives and starts charging using a Token that is
   * whitelisted: `WHITELIST`. The last method SHALL be used in the CDR.
   */
  auth_method: AuthMethod;

  /**
   * Reference to the authorization given by the eMSP. When the eMSP provided an
   * `authorization_reference` in either: real-time authorization, StartSession or ReserveNow, this
   * field SHALL contain the same value. When different `authorization_reference` values have been
   * given by the eMSP that are relevant to this Session, the last given value SHALL be used here.
   * @maxLength 36
   */
  authorization_reference?: string;

  /**
   * Location where the charging session took place, including only the relevant EVSE and Connector.
   */
  cdr_location: CdrLocation;

  /**
   * Identification of the Meter inside the Charge Point.
   * @maxLength 255
   */
  meter_id?: string;

  /**
   * Currency of the CDR in ISO 4217 Code.
   * @maxLength 3
   */
  currency: string;

  /**
   * List of relevant Tariff Elements, see: Tariff. When relevant, a _Free of Charge_ tariff should
   * also be in this list, and point to a defined _Free of Charge_ Tariff.
   */
  tariffs?: Tariff[];

  /**
   * List of Charging Periods that make up this charging session. A session consists of 1 or more
   * periods, where each period has a different relevant Tariff.
   */
  charging_periods: ChargingPeriod[];

  /**
   * Signed data that belongs to this charging Session.
   */
  signed_data?: SignedData;

  /**
   * Total sum of all the costs of this transaction in the specified currency.
   */
  total_cost: Price;

  /**
   * Total sum of all the fixed costs in the specified currency, except fixed price components of
   * parking and reservation. The cost not depending on amount of time/energy used etc. Can contain
   * costs like a start tariff.
   */
  total_fixed_cost?: Price;

  /**
   * Total energy charged, in kWh.
   */
  total_energy: number;

  /**
   * Total sum of all the cost of all the energy used, in the specified currency.
   */
  total_energy_cost?: Price;

  /**
   * Total duration of the charging session (including the duration of charging and not charging), in
   * hours.
   */
  total_time: number;

  /**
   * Total sum of all the cost related to duration of charging during this transaction, in the
   * specified currency.
   */
  total_time_cost?: Price;

  /**
   * Total duration of the charging session where the EV was not charging (no energy was transferred
   * between EVSE and EV), in hours.
   */
  total_parking_time?: number;

  /**
   * Total sum of all the cost related to parking of this transaction, including fixed price
   * components, in the specified currency.
   */
  total_parking_cost?: Price;

  /**
   * Total sum of all the cost related to a reservation of a Charge Point, including fixed price
   * components, in the specified currency.
   */
  total_reservation_cost?: Price;

  /**
   * Optional remark, can be used to provide additional human readable information to the CDR, for
   * example: reason why a transaction was stopped.
   * @maxLength 255
   */
  remark?: string;

  /**
   * This field can be used to reference an invoice, that will later be send for this CDR. Making it
   * easier to link a CDR to a given invoice. Maybe even group CDRs that will be on the same invoice.
   * @maxLength 39
   */
  invoice_reference_id?: string;

  /**
   * When set to `true`, this is a Credit CDR, and the field `credit_reference_id` needs to be set as
   * well.
   */
  credit?: boolean;

  /**
   * Is required to be set for a Credit CDR. This SHALL contain the `id` of the CDR for which this is
   * a Credit CDR.
   * @maxLength 39
   */
  credit_reference_id?: string;

  /**
   * When set to `true`, this CDR is for a charging session using the home charger of the EV Driver
   * for which the energy cost needs to be financial compensated to the EV Driver.
   */
  home_charging_compensation?: boolean;

  /**
   * Timestamp when this CDR was last updated (or created).
   */
  last_updated: string;
}
