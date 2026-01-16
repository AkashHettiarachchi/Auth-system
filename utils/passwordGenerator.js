const crypto = require("crypto");

const generateTempPassword = () => {
  return crypto.randomBytes(6).toString("hex");
};

module.exports = generateTempPassword;
