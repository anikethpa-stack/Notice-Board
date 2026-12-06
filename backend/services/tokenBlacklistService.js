/**
 * In-memory token revocation store supporting server-managed logout.
 * Stores revoked JWTs keyed by token string mapped to their expiration timestamp (ms).
 */

const revokedTokens = new Map();

/**
 * Periodically removes already-expired tokens to keep memory bounded.
 */
function pruneExpiredTokens() {
  const now = Date.now();
  for (const [token, expiresAtMs] of revokedTokens.entries()) {
    if (expiresAtMs <= now) {
      revokedTokens.delete(token);
    }
  }
}

/**
 * Marks a JWT as revoked until its natural expiration time.
 *
 * @param {string} token
 * @param {number|undefined} expSeconds - JWT `exp` claim in Unix seconds
 */
function revokeToken(token, expSeconds) {
  pruneExpiredTokens();
  const expiresAtMs = expSeconds
    ? expSeconds * 1000
    : Date.now() + 24 * 60 * 60 * 1000;
  revokedTokens.set(token, expiresAtMs);
}

/**
 * Checks whether a JWT has been revoked via logout.
 *
 * @param {string} token
 * @returns {boolean}
 */
function isTokenRevoked(token) {
  pruneExpiredTokens();
  return revokedTokens.has(token);
}

module.exports = {
  revokeToken,
  isTokenRevoked,
};
