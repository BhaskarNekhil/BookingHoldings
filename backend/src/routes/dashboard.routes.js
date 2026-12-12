const router = require("express").Router();
const { requireAuth } = require("../middleware/auth.middleware");
const controller = require("../controllers/dashboard.controller");

router.get("/", requireAuth, controller.getDashboard);

module.exports = router;
