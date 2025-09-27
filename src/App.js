import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Dashboard from "./pages/Dashboard";
import ComplaintsPage from "./pages/ComplaintsPage.js";
import ProtectedRoute from "./components/ProtectedRoute";
import Chatbot from "./pages/Chatbot";
// import SubmitComplaint from "./pages/SubmitComplaint";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route path="/complaints" element={<ComplaintsPage />} />
        <Route path="/chatbot" element={<Chatbot />} />
        {/* <Route path="/submit-complaint" element={<SubmitComplaint />} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
