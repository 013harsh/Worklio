const express = require("express");
const router = express.Router();
const cardController = require("../controller/cardController");
const { authenticateUser } = require("../middleware/authMiddleware");

router.use(authenticateUser);

router.get("/history", cardController.getCompletedHistory);
router.post("/", cardController.createCard);
router.get("/", cardController.getCardsByList);
router.get("/list/:listId", cardController.getCardsByList);
router.post("/:id/complete", cardController.completeCard);
router.get("/:id", cardController.getCardById);
router.put("/:id", cardController.updateCard);
router.delete("/:id", cardController.deleteCard);

module.exports = router;
