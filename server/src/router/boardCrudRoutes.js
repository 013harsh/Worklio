const express = require("express");
const router = express.Router();
const boardCrudController = require("../controller/boardCrudController");
const { authenticateUser } = require("../middleware/authMiddleware");

router.use(authenticateUser);

router.get("/", boardCrudController.getBoards);
router.post("/", boardCrudController.createBoard);
router.put("/:id", boardCrudController.updateBoard);
router.delete("/:id", boardCrudController.deleteBoard);

module.exports = router;
