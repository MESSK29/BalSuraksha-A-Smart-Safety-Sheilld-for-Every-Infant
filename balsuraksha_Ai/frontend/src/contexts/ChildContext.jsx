import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/apiConfig';
import { useToast } from '../utils/ToastContext';

const ChildContext = createContext();

export const useChild = () => {
    const context = useContext(ChildContext);
    if (!context) {
        throw new Error('useChild must be used within a ChildProvider');
    }
    return context;
};

export const ChildProvider = ({ children }) => {
    const [childList, setChildList] = useState([]);
    const [loading, setLoading] = useState(false);
    const toast = useToast();

    const fetchChildren = useCallback(async () => {
        setLoading(true);
        try {
            const authStr = localStorage.getItem('auth');
            if (!authStr) return;
            const auth = JSON.parse(authStr);
            const role = auth?.user?.role || auth?.role;
            if (!role) return;

            const endpoint = role === 'parent' ? '/api/parent/children' : '/api/worker/children';
            const response = await api.get(endpoint);

            if (response.data && response.data.success) {
                const data = Array.isArray(response.data.children) ? response.data.children : [];
                setChildList(data);
            } else {
                setChildList([]);
                toast.error(response.data?.message || 'Failed to load records');
            }
        } catch (error) {
            console.error('Failed to fetch children:', error);
            const msg = error.response?.data?.message || 'Server error while fetching records';
            toast.error(msg);
            setChildList([]);
        } finally {
            setLoading(false);
        }
    }, [toast]);

    const addChild = useCallback((newChild) => {
        setChildList(prev => [newChild, ...prev]);
    }, []);

    const updateChild = useCallback((updatedChild) => {
        setChildList(prev => prev.map(c => c.id === updatedChild.id ? updatedChild : c));
    }, []);

    const removeChildFromState = useCallback((childId) => {
        setChildList(prev => prev.filter(c => c.id !== childId));
    }, []);

    const deleteChild = useCallback(async (childId) => {
        if (!window.confirm('Are you sure you want to delete this child record? This action cannot be undone. (మీరు ఈ శిశువు రికార్డును తొలగించాలనుకుంటున్నారా? ఇది తిరిగి పొందలేము.)')) {
            return false;
        }

        try {
            const response = await api.delete(`/api/worker/children/${childId}`);
            if (response.data.success) {
                removeChildFromState(childId);
                toast.success(response.data.message || 'Child deleted successfully');
                return true;
            } else {
                toast.error(response.data.message || 'Failed to delete child');
                return false;
            }
        } catch (error) {
            console.error('Failed to delete child:', error);
            const msg = error.response?.data?.message || 'Error deleting child';
            toast.error(msg);
            return false;
        }
    }, [removeChildFromState, toast]);

    // Initial fetch when provider mounts (and auth exists)
    useEffect(() => {
        const auth = localStorage.getItem('auth');
        if (auth) {
            fetchChildren();
        }
    }, [fetchChildren]);

    const value = {
        children: childList,
        loading,
        fetchChildren,
        addChild,
        updateChild,
        removeChildFromState,
        deleteChild
    };

    return (
        <ChildContext.Provider value={value}>
            {children}
        </ChildContext.Provider>
    );
};
