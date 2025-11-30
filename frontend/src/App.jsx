import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; 
import { Toaster } from 'react-hot-toast'

// Import Pages (Assuming you have moved/renamed these files)
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard'; 
import LoadingScreen from './pages/LoadingScreen';

// --- PrivateRoute Component (Secures the Dashboard) ---
const PrivateRoute = ({ children }) => {
    const { user, isLoading } = useAuth();
    
    if (isLoading) {
        // You can replace this with a nice spinner/skeleton loader later
        return <LoadingScreen />;
        // return <div className="flex items-center justify-center min-h-screen text-lg text-gray-500">Authenticating...</div>;
    }

    // Redirect to login if not authenticated
    return user ? children : <Navigate to="/login" replace />;
};

// --- PublicRoute Component (Redirects authenticated users to dashboard) ---
const PublicRoute = ({ children }) => {
    const { user, isLoading } = useAuth();
    
    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen text-lg text-gray-500">Loading...</div>;
    }

    // Redirect to dashboard if already authenticated
    return user ? <Navigate to="/dashboard" replace /> : children;
};

// --- Main App Routing Component ---
const App = () => {
    return (
        <>
         <Toaster // ✅ 3. Add the Toaster component here
                position="bottom-center"
                toastOptions={{
                    duration: 3000,
                }}
            />
        <Routes>
          
            {/* Public Routes - Redirect to dashboard if already logged in */}
            <Route path="/login" element={
                <PublicRoute>
                    <LoginPage />
                </PublicRoute>
            } />
            <Route path="/register" element={
                <PublicRoute>
                    <RegisterPage />
                </PublicRoute>
            } />
            
            {/* Secured Route - Requires login */}
            <Route 
                path="/dashboard" 
                element={
                    <PrivateRoute>
                        <Dashboard />
                    </PrivateRoute>
                } 
            />

            {/* Default Route - Smart redirect based on auth status */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Fallback for unknown paths */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes> 
        </>
    );
};

export default App;