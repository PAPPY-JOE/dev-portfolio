import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate } from
'react-router-dom';
import { AdminLogin } from './admin/AdminLogin';
import { AdminDashboard } from './admin/AdminDashboard';
import { ContentProvider } from './context/ContentContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Loader2 } from 'lucide-react';
import { StudioHome, StudioFounder } from './components/StudioHome';
import { StudioWorkArchive } from './components/StudioWorkArchive';
import { StudioWorkCase } from './components/StudioWork';
import { StudioNotFound } from './components/StudioNotFound';
import { StudioCareers } from './components/StudioCareers';
import { StudioPlanner } from './components/StudioPlanner';
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-terminal-black flex items-center justify-center">
      <div className="text-center">
        <Loader2
          size={48}
          className="text-accent-green animate-spin mx-auto mb-4" />

        <p className="text-terminal-muted font-mono text-sm">
          Initializing system...
        </p>
      </div>
    </div>);

}
function ProtectedRoute({ children }: {children: React.ReactNode;}) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return <LoadingScreen />;
  }
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StudioHome />} />
      <Route path="/joseph" element={<StudioFounder />} />
      <Route path="/work" element={<StudioWorkArchive />} />
      <Route path="/careers" element={<StudioCareers />} />
      <Route path="/plan" element={<StudioPlanner />} />
      <Route path="/work/:slug" element={<StudioWorkCase />} />
      <Route path="*" element={<StudioNotFound />} />
      <Route path="/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
        <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />

    </Routes>);

}
export function App() {
  return (
    <Router>
      <AuthProvider>
        <ContentProvider>
          <AppRoutes />
        </ContentProvider>
      </AuthProvider>
    </Router>);

}
