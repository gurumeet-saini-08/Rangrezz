const express = require("express");
const { uploadProfileImage } = require("../controllers/profileController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post(
    "/profile-image",
    protect,
    upload.single("profileImage"),
    uploadProfileImage
);

module.exports = router;