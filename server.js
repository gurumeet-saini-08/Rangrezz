require("dotenv").config();

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const { protect, protectPage } = require("./middleware/authMiddleware");
const profileRoutes = require("./routes/profileRoutes");
const gameResultRoutes = require("./routes/gameResultRoutes");


const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "static")));

app.use("/api/auth", authRoutes);
app.use("/api", profileRoutes);
app.use("/api", gameResultRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "home.html"));
});

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "login.html"));
});

app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "register.html"));
});

app.get("/dashboard", protectPage, (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "dashboard.html"));
});

app.get("/modules.html", (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "modules.html"));
});

app.get("/Game_one", (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "Game_one.html"));
});

app.get("/Game_two", (req, res) => {
    res.sendFile(path.join(__dirname, "templates", "Game_one.html"));
});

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
            avatar: req.user.avatar
        }
    });
});

const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Rangrezz server running on port ${PORT}`);
    });
};

startServer();