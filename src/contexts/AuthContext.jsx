import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Hydrate user from token if needed (omitted for MVP simplicity, relying on stored token)
        if (token) {
            // In a real app, verify token validity here
        }
    }, [token]);

    const login = (userData, authToken) => {
        setUser(userData);
        setToken(authToken);
        localStorage.setItem('token', authToken);
        navigate('/language'); // Redirect after login
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        navigate('/'); // Redirect to Welcome
    };

    // Helper to make authenticated fetch calls
    const authFetch = async (url, options = {}) => {
        const headers = {
            ...options.headers,
            'Authorization': `Bearer ${token}`
        };
        // Resolve API base URL from environment (Vite) or default to localhost:8000
        const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:8000';
        // If the provided url already looks absolute, use it as-is, otherwise prefix with apiBase
        const fullUrl = /^https?:\/\//i.test(url) ? url : `${apiBase.replace(/\/$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
        const res = await fetch(fullUrl, { ...options, headers });
        if (res.status === 401) {
            logout(); // Auto logout on 401
            throw new Error("Unauthorized");
        }
        return res;
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, authFetch, isAuthenticated: !!token }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
