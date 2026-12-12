const router = require("express").Router();
const { requireAuth } = require("../middleware/auth.middleware");
const controller = require("../controllers/profile.controller");

router.get("/:userId", requireAuth, controller.getProfile);

module.exports = router;
