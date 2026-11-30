const express = require("express");
const router = express.Router();
const boardController = require("../controller/boardController");
const { authenticateUser } = require("../middleware/authMiddleware");

router.use(authenticateUser);

// Invitations for logged-in user (must be before /:id)
router.get("/invitations/pending", boardController.getPendingInvitations);
router.post(
  "/invitations/:inviteId/respond",
  boardController.respondToInvitation,
);

// Workspace CRUD
router.post("/", boardController.createWorkspace);
router.get("/", boardController.getAllWorkspaces);
router.get("/:id", boardController.getWorkspaceById);
router.put("/:id", boardController.updateWorkspace);
router.delete("/:id", boardController.deleteWorkspace);

// Workspace members
router.get("/:id/members", boardController.getWorkspaceMembers);
router.post("/:id/members", boardController.inviteWorkspaceMember);
router.put("/:id/members/:memberId", boardController.updateWorkspaceMemberRole);
router.delete("/:id/members/:memberId", boardController.removeWorkspaceMember);

module.exports = router;
