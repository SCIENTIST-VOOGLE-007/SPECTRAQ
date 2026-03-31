import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import AnimatedBackground from "./components/AnimatedBackground";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import Dataset from "./pages/Dataset";
import ClassicalDashboard from "./pages/ClassicalDashboard";
import QuantumDashboard from "./pages/QuantumDashboard";
import Comparison from "./pages/Comparison";
import Analytics from "./pages/Analytics";
import History from "./pages/History";

export default function App() {
  return (
    <div className="app-root">
      <AnimatedBackground />
      <Navbar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dataset" element={<Dataset />} />
          <Route path="/classical" element={<ClassicalDashboard />} />
          <Route path="/quantum" element={<QuantumDashboard />} />
          <Route path="/comparison" element={<Comparison />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  );
}
