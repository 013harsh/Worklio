const express = require("express");
const router = express.Router();
const authController = require("../controller/authController");
const {
  validateSignup,
  validateLogin,
} = require("../middleware/validateMiddleware");
const { authenticateUser } = require("../middleware/authMiddleware");

router.post("/signup", validateSignup, authController.signup);
router.post("/login", validateLogin, authController.login);
router.post("/logout", authController.logout);
router.get("/me", authenticateUser, authController.getMe);

module.exports = router;
