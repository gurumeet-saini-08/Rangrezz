const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Session = require("../models/Session");
const crypto = require("crypto");
const mongoose = require("mongoose");

const registerUser = async (req, res) => {
    try {
        const { name, email, password, studentClass } = req.body;

        if (!name || !email || !password || !studentClass) {
            return res.status(400).json({
                message: "Please provide name, email, class, and password"
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanName.length < 2 || cleanName.length > 50) {
            return res.status(400).json({
                message: "Name must be between 2 and 50 characters"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        if (!["1", "2", "3"].includes(studentClass)) {
            return res.status(400).json({
                message: "Please select a valid class"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const existingUser = await User.findOne({ email: cleanEmail });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            studentClass,
            password
        });

        return res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                studentClass: user.studentClass,
                coins: user.coins,
                avatar: user.avatar
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: cleanEmail }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const sessionId = new mongoose.Types.ObjectId();

        const token = jwt.sign(
            {
                userId: user._id,
                sessionId: sessionId.toString()
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        await Session.create({
            _id: sessionId,
            user: user._id,
            tokenHash,
            lastActivity: new Date(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        res.cookie("rangrezzToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                studentClass: user.studentClass,
                role: user.role,
                coins: user.coins,
                avatar: user.avatar,
                profileImage: user.profileImage
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
};

const logoutUser = async (req, res) => {
    try {
        const token = req.cookies?.rangrezzToken;

        if (token) {
            const tokenHash = crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");

            await Session.findOneAndDelete({ tokenHash });
        }

        res.clearCookie("rangrezzToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            message: "Logout successful"
        });
    } catch (error) {
        console.error("Logout error:", error.message);

        res.clearCookie("rangrezzToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(500).json({
            message: "Unable to invalidate the session."
        });
    }
};

const updateActivity = async (req, res) => {
try {
const session = req.session;
    session.lastActivity = new Date();
    await session.save();

    return res.status(200).json({
        message: "Activity updated"
    });
} catch (error) {
    console.error("Activity update error:", error.message);

    return res.status(500).json({
        message: "Unable to update activity."
    });
}
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    updateActivity
};