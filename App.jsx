// frontend/src/App.jsx
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Lazy import pages (replace paths if your files are in other folders)
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Verify from './pages/Verify.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';

// Views inside dashboard (you may already have some of these; keep the imports consistent)
import ProjectsView from './views/ProjectsView.jsx';
import TasksView from './views/TasksView.jsx';
import MyTasksView from './views/MyTasksView.jsx';
import ProjectForm from './views/ProjectForm.jsx';

// Helper: protected route
import ProtectedRoute from './utils/ProtectedRoute.jsx';

export default function App() {
  const token = localStorage.getItem('token');

  return (
    <BrowserRouter>
      <Suspense fallback={<div>Loading…</div>}>
        <Routes>
          <Route path="/" element={ token ? <Navigate to="/dashboard" /> : <Navigate to="/login" /> } />

          {/* Public pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/reset" element={<ResetPassword />} />
          <Route path="/verify" element={<Verify />} />

          {/* Protected dashboard root */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
            {/* Nested dashboard routes — Dashboard should render an Outlet */}
            <Route index element={<Navigate to="projects" replace />} />
            <Route path="projects" element={<ProjectsView />} />
            <Route path="projects/new" element={<ProjectForm />} />
            <Route path="projects/:id/edit" element={<ProjectForm />} />
            <Route path="tasks" element={<TasksView />} />
            <Route path="my-tasks" element={<MyTasksView />} />
            {/* add other nested routes like Team, Chat, Settings as needed */}
          </Route>

          {/* Fallback */}
          <Route path="*" element={<div style={{padding:40}}>404 — Page not found. <a href="/">Go home</a></div>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
