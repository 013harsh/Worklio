const express = require("express");
const router = express.Router();
const listController = require("../controller/listController");
const { authenticateUser } = require("../middleware/authMiddleware");

router.use(authenticateUser);

router.post("/", listController.createList);
router.get("/", listController.getListsByBoard);
router.get("/board/:boardId", listController.getListsByBoard);
router.get("/:id", listController.getListById);
router.put("/:id", listController.updateList);
router.delete("/:id", listController.deleteList);

module.exports = router;
