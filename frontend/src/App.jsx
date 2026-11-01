import { Routes, Route } from "react-router-dom";
import LoginPage from "./features/auth/LoginPage";
// import RegisterPage from "./features/auth/RegisterPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>Home</h1>} />
      <Route path="/login" element={<LoginPage />} />
      {/* <Route path="/register" element={<RegisterPage />} /> */}
    </Routes>
  );
}