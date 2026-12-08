const GameResult = require("../models/GameResult");

const saveGameResult = async (req, res) => {
    try {
        const { gameName, score, stars, completed } = req.body;


        if (
            typeof gameName !== "string" ||
            !gameName.trim() ||
            typeof score !== "number" ||
            !Number.isFinite(score) ||
            score < 0 ||
            typeof stars !== "number" ||
            !Number.isInteger(stars) ||
            stars < 0 ||
            typeof completed !== "boolean"
        ) {
            return res.status(400).json({
                message: "Please provide valid game result details."
            });
        }

        const gameResult = await GameResult.create({
            user: req.user._id,
            gameName: gameName.trim(),
            score,
            stars,
            completed
        });

        return res.status(201).json({
            message: "Game result saved successfully.",
            result: gameResult
        });
    } catch (error) {
        console.error("Save game result error:", error.message);

        return res.status(500).json({
            message: "Unable to save game result."
        });
    }

};

const getGameResults = async (req, res) => {
    try {
        const results = await GameResult.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            results
        });
    } catch (error) {
        console.error("Get game results error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve game results."
        });
    }


};

module.exports = {
    saveGameResult,
    getGameResults
};