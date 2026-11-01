// App.jsx
import { Routes, Route } from "react-router-dom";
import { apiFetch } from "./api/client";
// import LoginPage from "./features/auth/LoginPage";
// import RegisterPage from "./features/auth/RegisterPage";


export default function App() {
  // 1. the test function goes here, above the return
  async function testLogin() {
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: "admin1@gmail.com",
          password: "admin1",
        }),
      });
      console.log("SUCCESS:", data);
    } catch (err) {
      console.log("ERROR:", err.message);
    }
  }
  async function testRegister() {
  try {
    const data = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Test User",
        email: "frontend@test.com",   // must be a NEW email
        password: "12345678",
      }),
    });
    console.log("REGISTER SUCCESS:", data);
  } catch (err) {
    console.log("REGISTER ERROR:", err.message);
  }
}

  return (
    <>
      {/* 2. the button goes here, inside the return */}
      <button onClick={testRegister}>Test register</button>
      <button onClick={testLogin}>Test login</button>

      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        {/* <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} /> */}
      </Routes>
    </>
  );

  
}