import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Modules from "./pages/Modules";
import GameOne from "./pages/GameOne";
import GameTwo from "./pages/GameTwo";
import GameThree from "./pages/GameThree";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/index.html" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login.html" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register.html" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard.html" element={<Dashboard />} />
        <Route path="/modules" element={<Modules />} />
        <Route path="/modules.html" element={<Modules />} />
        <Route path="/Game_One" element={<GameOne />} />
        <Route path="/Game_one" element={<GameOne />} />
        <Route path="/Game_two" element={<GameTwo />} />
        <Route path="/Game_Two" element={<GameTwo />} />
        <Route path="/Game_three" element={<GameThree />} />
        <Route path="/Game_Three" element={<GameThree />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;