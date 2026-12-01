const express = require("express");
const router = express.Router();
const aiController = require("../controller/aiController");
const { authenticateUser } = require("../middleware/authMiddleware");

router.use(authenticateUser);

router.post("/summary", aiController.getAiSummary);

module.exports = router;
