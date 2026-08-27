import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Citizen Pages
import CitizenDashboard from './pages/CitizenDashboard';
import ReportBin from './pages/ReportBin';
import MyReports from './pages/MyReports';
import NearbyBins from './pages/NearbyBins';

// Protected Worker Pages
import WorkerDashboard from './pages/WorkerDashboard';
import AssignedRoutes from './pages/AssignedRoutes';

// Protected Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import ManageBins from './pages/ManageBins';
import ManageReports from './pages/ManageReports';
import ManageRoutes from './pages/ManageRoutes';
import ManageUsers from './pages/ManageUsers';
import Analytics from './pages/Analytics';

// Shared Protected Pages
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Authenticated Dashboard Layout Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/notifications" element={<Notifications />} />

                {/* Citizen Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
                  <Route path="/citizen" element={<CitizenDashboard />} />
                  <Route path="/citizen/report" element={<ReportBin />} />
                  <Route path="/citizen/my-reports" element={<MyReports />} />
                  <Route path="/citizen/nearby-bins" element={<NearbyBins />} />
                </Route>

                {/* Worker Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['worker', 'admin']} />}>
                  <Route path="/worker" element={<WorkerDashboard />} />
                  <Route path="/worker/routes" element={<AssignedRoutes />} />
                  <Route path="/worker/nearby-bins" element={<NearbyBins />} />
                  <Route path="/worker/reports" element={<ManageReports />} />
                </Route>

                {/* Admin Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/bins" element={<ManageBins />} />
                  <Route path="/admin/reports" element={<ManageReports />} />
                  <Route path="/admin/routes" element={<ManageRoutes />} />
                  <Route path="/admin/users" element={<ManageUsers />} />
                  <Route path="/admin/analytics" element={<Analytics />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback redirect to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
