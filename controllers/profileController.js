const User = require("../models/User");
const fs = require("fs/promises");
const path = require("path");

const uploadProfileImage = async (req, res) => {
    let newImagePath;

    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a profile image."
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            await fs.unlink(req.file.path).catch(() => { });

            return res.status(404).json({
                message: "User not found."
            });
        }

        const previousImage = user.profileImage;

        newImagePath = `/uploads/${req.file.filename}`;

        user.profileImage = newImagePath;
        await user.save();

        if (previousImage && previousImage.startsWith("/uploads/")) {
            const previousFilename = path.basename(previousImage);
            const previousFilePath = path.join(
                __dirname,
                "..",
                "uploads",
                previousFilename
            );

            if (previousFilename !== req.file.filename) {
                await fs.unlink(previousFilePath).catch(() => { });
            }
        }

        return res.status(200).json({
            message: "Profile image uploaded successfully.",
            profileImage: newImagePath
        });
    } catch (error) {
        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => { });
        }

        console.error("Profile image upload error:", error.message);

        return res.status(500).json({
            message: "Unable to upload profile image."
        });
    }

};

module.exports = { uploadProfileImage };