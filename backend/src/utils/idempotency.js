const crypto = require("node:crypto");

function requestFingerprint(body = {}) {
  return crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");
}

function actorKey(userId, email) {
  if (userId) return userId;
  const normalizedEmail = String(email || "").trim().toLowerCase();
  return normalizedEmail ? `email:${normalizedEmail}` : "email:";
}

module.exports = { requestFingerprint, actorKey };
