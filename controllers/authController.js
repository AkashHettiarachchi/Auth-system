const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const transporter = require("../config/mailer");
const generateTempPassword = require("../utils/passwordGenerator");
const resetCodeGenerator = require("../utils/resetCodeGenerator");



exports.registerUser = async (req, res) => {
  try {
    const { name, email, mobile, nic } = req.body;

    // Input validation
    if (!name || !email || !mobile || !nic) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already registered" });

    // Generate temporary password
    const tempPassword = generateTempPassword();

    // Hash password
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Generate email verification token
    const emailToken = crypto.randomBytes(32).toString("hex");

    // Save user
    const user = await User.create({
      name,
      email,
      mobile,
      nic,
      password: hashedPassword,
      emailVerificationToken: emailToken,
      isEmailVerified: false
    });

    // Send verification email
    const verificationLink = `${process.env.BASE_URL}/api/auth/verify/${emailToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify Your Account",
      html: `
        <h3>Welcome ${name}</h3>
        <p>Your temporary password:</p>
        <b>${tempPassword}</b>
        <p>Click the link below to verify your email:</p>
        <a href="${verificationLink}">Verify Email</a>
      `
    });

    res.status(201).json({
      message: "Registration successful. Check your email."
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Invalid credentials" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    if (!user.isEmailVerified)
      return res.status(401).json({ message: "Email not verified" });

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const accessToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    user.refreshTokenHash = refreshTokenHash;
    await user.save();

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      note: "If you used a temporary password, please reset it soon."
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate input
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Check user existence
    const user = await User.findOne({ email });
    if (!user) {
      // Generic message for security
      return res.status(200).json({
        message: "If the email exists, a reset code has been sent"
      });
    }

    //  Generate 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    //  Store hashed code + expiry (10 minutes)
    user.passwordResetCode = resetCode;
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    //  Send reset code via email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Code",
      html: `
        <h3>Password Reset Request</h3>
        <p>Your password reset code is:</p>
        <h2>${resetCode}</h2>
        <p>This code will expire in 10 minutes.</p>
      `
    });

    //  Response
    res.status(200).json({
      message: "If the email exists, a reset code has been sent"
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    // Validate input
    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({ message: "Invalid request1" });
    }

    // Strong password validation
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ message: "Invalid request2" });
    }

    // Find user with valid reset code & not expired
    const user = await User.findOne({
      email,
      passwordResetCode: resetCode,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset code" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset fields
    user.password = hashedPassword;
    user.passwordResetCode = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    res.status(200).json({
      message: "Password reset successful. Please login with new password."
    });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.logoutUser = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // If no refresh token, return safe response
    if (!refreshToken) {
      return res.status(200).json({ message: "Logout successful" });
    }

    // Verify refresh token signature
    let decoded;
    try {
      decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );
    } catch (err) {
      // Invalid or expired refresh token
      return res.status(200).json({ message: "Logout successful" });
    }

    // Hash received refresh token
    const hashedRefreshToken = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // Find user with matching refresh token
    const user = await User.findOne({
      _id: decoded.userId,
      refreshTokenHash: hashedRefreshToken
    });

    // Invalidate refresh token
    if (user) {
      user.refreshTokenHash = null;
      await user.save();
    }

    // Return success response
    res.status(200).json({ message: "Logout successful" });

  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Find user by token
    const user = await User.findOne({ emailVerificationToken: token });

    if (!user) {
      return res.status(400).send("Invalid or expired verification link");
    }

    // Verify email
    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    await user.save();

    res.send("Email verified successfully. You can now log in.");
  } catch (error) {
    res.status(500).send("Server error during email verification");
  }
};

