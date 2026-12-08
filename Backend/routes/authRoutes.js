const express = require("express");

const {
registerUser,
loginUser,
logoutUser,
updateActivity
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/activity", protect, updateActivity);

module.exports = router;