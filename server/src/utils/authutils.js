const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const generateAuthToken = (user) => {
  return jwt.sign(
    {
      id: user.id ?? user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

module.exports = { generateAuthToken, getCookieOptions };
