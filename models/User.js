const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  mobile: {
    type: String,
    required: true
  },

  nic: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    default: "user"
  },

  isEmailVerified: {
    type: Boolean,
    default: false
  },

  emailVerificationToken: {
    type: String
  },
  passwordResetCode: {
    type: String
  },
  passwordResetExpires: {
    type: Date
  },
  refreshTokenHash: {
    type: String
  }
  
},
{
  timestamps: true
  
});

module.exports = mongoose.model("User", userSchema);
