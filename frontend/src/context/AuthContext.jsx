// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    getCurrentUser,
    loginUser,
    registerUser,
    logoutUser,
    // Import the new token management functions
    setToken,
    clearToken,
    loadToken,
    googleLogin,
    
} from '../Api/notesApi.js';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    // On initial app load, check if a token exists in storage and validate it
    useEffect(() => {
        const checkAuthStatus = async () => {
            try {
                // Set a timeout to prevent infinite loading
                const timeoutId = setTimeout(() => {
                    setIsLoading(false);
                }, 10000); // 10 second timeout
                
                // First, load the token from storage into memory
                const token = await loadToken();
                
                if (!token) {
                    setUser(null);
                    clearTimeout(timeoutId);
                    setIsLoading(false);
                    return;
                }
                
                // Then, verify the token by fetching the current user
                const response = await getCurrentUser();
                
                if (response && response.data && response.data.success) {
                    setUser(response.data.data);
                } else {
                    setUser(null);
                    // Clear invalid token
                    clearToken();
                }
                
                clearTimeout(timeoutId);
            } catch (error) {
                console.error('Auth check failed:', error);
                setUser(null);
                // Clear any invalid token
                clearToken();
            } finally {
                setIsLoading(false);
            }
        };

        checkAuthStatus();
    }, []);

    const login = async (data) => {
        try {
            const response = await loginUser(data);
            if (response.data.success) {
                const { user, accessToken } = response.data.data;
                // Instantly set the token in memory and save it to storage
                setToken(accessToken);
                setUser(user);
                navigate('/dashboard');
            }
        } catch (error) {
            throw error.response?.data?.message || 'Login failed';
        }
    };

    const register = async (data) => {
        try {
            const response = await registerUser(data);
            if(response.data.success){
                // For a better user experience, automatically log them in
                await login({email: data.email, password: data.password});
            }
        } catch (error) {
             throw error.response?.data?.message || 'Registration failed';
        }
    };

    const logout = async () => {
        try {
            await logoutUser();
        } catch (error) {
            console.error("Server logout failed, cleaning up client-side:", error);
        } finally {
            setUser(null);
            clearToken(); // Clear the token from memory and storage
            navigate('/login');
        }
    };

    const loginWithGoogle = async (idToken) => {
    try {
        const response = await googleLogin(idToken);
        if (response.data.success) {
            const { user, accessToken } = response.data.data;
            setToken(accessToken);
            setUser(user);
            navigate('/dashboard');
        }
    } catch (error) {
        throw error.response?.data?.message || 'Google Login failed';
    }
};

    const value = { user, isLoading, login, register, logout, loginWithGoogle, isAuthenticated: !!user };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};