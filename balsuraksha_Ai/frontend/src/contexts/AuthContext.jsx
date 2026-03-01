import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedAuth = localStorage.getItem('auth');
        if (storedAuth) {
            try {
                setAuth(JSON.parse(storedAuth));
            } catch (e) {
                console.error('Failed to parse auth data', e);
                localStorage.removeItem('auth');
            }
        }
        setLoading(false);
    }, []);

    const login = useCallback((authData) => {
        setAuth(authData);
        localStorage.setItem('auth', JSON.stringify(authData));

        const role = authData.role || (authData.user && authData.user.role);
        if (role === 'supervisor') {
            window.location.href = '/supervisor-dashboard';
        }
    }, []);

    const logout = useCallback(() => {
        setAuth(null);
        localStorage.removeItem('auth');
        window.location.href = '/';
    }, []);

    const value = {
        auth,
        user: auth?.user,
        role: auth?.role || auth?.user?.role,
        isAuthenticated: !!auth,
        loading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
