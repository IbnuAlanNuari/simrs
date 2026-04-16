import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AuditLogPage from './pages/AuditLogPage';
import UserManagementPage from './pages/UserManagementPage';
import RawatJalanPage from './pages/RawatJalanPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route 
          path="/audit-logs" 
          element={
            <ProtectedRoute>
              <AuditLogPage />
            </ProtectedRoute>
          } 
        />
        <Route
          path="/user-management"
          element={
            <ProtectedRoute>
              <UserManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rawat-jalan"
          element={
            <ProtectedRoute>
              <RawatJalanPage />
            </ProtectedRoute>
          }
        />
        <Route path="/outpatient-registration" element={<Navigate to="/rawat-jalan" replace />} />
        <Route path="/" element={<Navigate to="/audit-logs" replace />} />
        <Route path="/dashboard" element={<Navigate to="/audit-logs" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
