const TRIP_ROLES = new Set(["creator", "seeker"]);
const GENDER_PREFERENCES = new Set(["ANY", "SAME_GENDER"]);
const REQUEST_STATUSES = new Set(["APPROVED", "REJECTED"]);

function hasSignupFields(body = {}) {
  return Boolean(body.email && body.name && body.password && body.gender);
}

function isTripRole(role) { return TRIP_ROLES.has(role); }
function isGenderPreference(preference) { return GENDER_PREFERENCES.has(preference); }
function isReviewStatus(status) { return REQUEST_STATUSES.has(status); }
function hasGroupCapacity(memberCount, maxSize, additionalMembers = 1) {
  return Number(memberCount) + Number(additionalMembers) <= Number(maxSize);
}

module.exports = { hasSignupFields, isTripRole, isGenderPreference, isReviewStatus, hasGroupCapacity };
