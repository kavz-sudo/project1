// frontend/src/utils/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Wrap pages that require login:
 * <ProtectedRoute><Dashboard /></ProtectedRoute>
 */
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    // not logged in
    return <Navigate to="/login" replace />;
  }
  return children;
}
