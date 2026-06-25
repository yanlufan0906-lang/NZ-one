/**
 * API contract reference for the customer portal.
 * The backend uses snake_case JSON fields and authenticated customer endpoints
 * require: Authorization: Bearer <access_token>.
 *
 * @typedef {Object} LoginRequest
 * @property {string} email
 * @property {string} password
 * @property {string=} two_factor_code
 *
 * @typedef {Object} AuthenticatedLoginResponse
 * @property {'authenticated'} status
 * @property {string} session_id
 * @property {string} access_token
 * @property {string} refresh_token
 * @property {{ user_id: string, email: string, role: 'Customer'|'Admin', issued_at: string }} user
 *
 * @typedef {Object} MfaRequiredResponse
 * @property {'mfa_required'} status
 * @property {string} challenge_id
 * @property {string} challenge_token
 * @property {string} challenge_scope
 * @property {string} expires_at
 * @property {number} attempts_remaining
 *
 * @typedef {Object} EnableWalletRequest
 * @property {string} currency
 *
 * @typedef {Object} FxQuoteRequest
 * @property {string} from_currency
 * @property {string} to_currency
 * @property {number} amount
 *
 * @typedef {Object} CreateCardRequest
 * @property {string} holder_name
 * @property {string} currency
 * @property {number} spend_limit
 * @property {'virtual'|'physical'} card_type
 *
 * @typedef {Object} CommonApiError
 * @property {string} code
 * @property {string} message
 */

export {};
