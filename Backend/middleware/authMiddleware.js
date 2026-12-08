const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Session = require("../models/Session");
const crypto = require("crypto");

const INACTIVITY_TIMEOUT = 60 * 1000;

const validateSession = async (token) => {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.sessionId) {
        throw new Error("Session ID missing");
    }

    const session = await Session.findOne({
        _id: decoded.sessionId,
        user: decoded.userId
    });

    if (!session) {
        throw new Error("Session not found");
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    if (session.tokenHash !== tokenHash) {
        throw new Error("Invalid session token");
    }

    const now = Date.now();

    if (
        now - session.lastActivity.getTime() >= INACTIVITY_TIMEOUT ||
        session.expiresAt.getTime() <= now
    ) {
        await Session.deleteOne({ _id: session._id });
        throw new Error("Session expired");
    }

    const user = await User.findById(decoded.userId);

    if (!user) {
        await Session.deleteOne({ _id: session._id });
        throw new Error("User not found");
    }

    session.lastActivity = new Date();
    await session.save();

    return { user, session };

};

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : req.cookies?.rangrezzToken;

        if (!token) {
            return res.status(401).json({
                message: "Access denied. Please log in."
            });
        }

        const { user, session } = await validateSession(token);

        req.user = user;
        req.session = session;

        next();
    } catch (error) {
        if (req.cookies?.rangrezzToken) {
            res.clearCookie("rangrezzToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/"
            });
        }

        return res.status(401).json({
            message: "Your session is invalid or expired. Please log in again."
        });
    }

};

const protectPage = async (req, res, next) => {
    try {
        const token = req.cookies?.rangrezzToken;

        if (!token) {
            return res.redirect("/login");
        }

        const { user, session } = await validateSession(token);

        req.user = user;
        req.session = session;

        next();
    } catch (error) {
        res.clearCookie("rangrezzToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.redirect("/login");
    }

};

module.exports = { protect, protectPage };