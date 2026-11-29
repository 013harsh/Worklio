const express = require("express");
const router = express.Router();
const authController = require("../controller/authController");
const {
  validateSignup,
  validateLogin,
} = require("../middleware/validateMiddleware");
const { authenticateUser } = require("../middleware/authMiddleware");

router.post("/register", validateSignup, authController.registerUser);
router.post("/login", validateLogin, authController.loginUser);
router.post("/logout", authController.logout);
router.get("/me", authenticateUser, authController.userdetails);

module.exports = router;
