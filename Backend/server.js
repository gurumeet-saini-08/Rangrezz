const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const fs = require("fs");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const { protect, protectPage } = require("./middleware/authMiddleware");
const profileRoutes = require("./routes/profileRoutes");
const gameResultRoutes = require("./routes/gameResultRoutes");

const app = express();

const frontendDistPath = path.join(__dirname, "..", "Frontend", "dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

const serveReactApp = (req, res) => {
    if (fs.existsSync(frontendIndexPath)) {
        return res.sendFile(frontendIndexPath);
    }

    return res.status(503).send(
        "React frontend is not built yet. Run 'npm run build' in Frontend/ or 'npm run dev' in Frontend/."
    );
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(express.static(frontendDistPath));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api", profileRoutes);
app.use("/api", gameResultRoutes);

app.get("/api/auth/verify", protect, (req, res) => {
    res.json({
        message: "Authentication successful",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            studentClass: req.user.studentClass,
            role: req.user.role,
            coins: req.user.coins,
            avatar: req.user.avatar,
            profileImage: req.user.profileImage
        }
    });
});

app.get("/dashboard", protectPage, serveReactApp);

app.use((req, res, next) => {
    if (
        req.method !== "GET" ||
        req.path.startsWith("/api/") ||
        req.path.startsWith("/uploads/")
    ) {
        return next();
    }

    return serveReactApp(req, res);
});

const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Rangrezz server running on port ${PORT}`);
    });
};

startServer();
