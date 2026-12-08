const express = require("express");
const { saveGameResult, getGameResults } = require("../controllers/gameResultController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/game-results", protect, saveGameResult);
router.get("/game-results", protect, getGameResults);

module.exports = router;