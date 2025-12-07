import { useState, useContext, useEffect } from "react";
import api from "../src/services/api";
import { toast } from "react-toastify";
import { AuthContext } from "./AuthContext";

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
const AuthProvider = ({ children }) => {
    // ==================== STATE DECLARATIONS ====================
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ==================== TOAST HELPERS ====================
    const showSuccess = (msg) => toast.success(msg, {
        position: "top-center",
        autoClose: 3000,
        className: 'modal-toast success-toast',
        bodyClassName: 'modal-toast-body',
        closeButton: true,
        closeOnClick: true,
        draggable: true,
        pauseOnHover: true
    });

    const showError = (msg) => toast.error(msg, {
        position: "top-center",
        autoClose: 5000,
        className: 'modal-toast error-toast',
        bodyClassName: 'modal-toast-body',
        closeButton: true,
        closeOnClick: true,
        draggable: true,
        pauseOnHover: true
    });

    const showLoading = (msg) => toast.loading(msg, {
        position: "top-center",
        className: 'modal-toast loading-toast',
        bodyClassName: 'modal-toast-body',
        closeButton: false,
        closeOnClick: false,
        draggable: false,
        pauseOnHover: false
    });

    // ==================== GET USER ====================
    const getUser = async () => {
        const loadingToast = showLoading('Loading user data...');

        try {
            // Use the axios instance directly to get full response
            const response = await api.axios.get('/admin/profile');
            console.log('Full API response:', response);
            console.log('Response status:', response.status);
            console.log('Response data:', response.data);

            toast.dismiss(loadingToast);

            // Check response status and data
            if (response.status === 200 && response.data) {
                setUser(response.data);
                setIsAuthenticated(true);
                setLoading(false);
                showSuccess('User data loaded successfully');
                return response.data;
            } else {
                setLoading(false);
                showError('Failed to load user data: Invalid response format');
                return null;
            }
        } catch (error) {
            toast.dismiss(loadingToast);

            console.log('API Error:', error);
            console.log('Error response:', error.response);
            console.log('Error status:', error.response?.status);

            const errorMsg = error.response?.data?.message || 'Failed to load user data';
            showError(errorMsg);

            if (error.response?.status === 401) {
                console.log('401 error - removing token');
                localStorage.removeItem('authToken');
                showError('Session expired. Please login again.');
            }

            setIsAuthenticated(false);
            setUser(null);
            setLoading(false);
            return null;
        }
    };

    // ==================== LOGIN ====================
    const login = async (credentials) => {
        setLoading(true);
        setError(null);

        const loadingToast = showLoading('Attempting to login...');

        try {
            const response = await api.post('/admin/auth/login', credentials);

            toast.dismiss(loadingToast);

            const accessToken = response?.accessToken || response?.token;
            const refreshToken = response?.refreshToken;

            if (accessToken) {
                localStorage.setItem('authToken', accessToken);
                if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

                showSuccess('Login successful! Loading your profile...');
                await getUser();
                return { success: true, user: response };
            } else {
                showError('Login failed: No access token received');
                throw new Error('Invalid login response');
            }
        } catch (error) {
            toast.dismiss(loadingToast);
            showError('Login failed');
            return { success: false };
        } finally {
            setLoading(false);
        }
    };


    // ==================== LOGOUT ====================
    const logout = async () => {
        setLoading(true);
        setError(null);

        const loadingToast = showLoading('Logging out...');

        try {
            // Call logout API if available
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                const response = await api.post('/admin/auth/logout', { refreshToken });

                toast.dismiss(loadingToast);

                if (response.success) {
                    showSuccess('Logged out successfully from server');
                } else {
                    showError('Server logout completed, but local cleanup successful');
                }
            } else {
                toast.dismiss(loadingToast);
                showSuccess('Logged out successfully');
            }
        } catch (error) {
            toast.dismiss(loadingToast);

            let errorMsg = 'Logout completed locally, but server cleanup failed';

            if (error.response) {
                switch (error.response.status) {
                    case 401:
                        errorMsg = 'Already logged out from server';
                        break;
                    case 404:
                        errorMsg = 'Logout endpoint not found, but local logout successful';
                        break;
                    case 500:
                        errorMsg = 'Server error during logout, but local logout successful';
                        break;
                    default:
                        errorMsg = 'Server logout failed, but local logout successful';
                }
            } else if (error.request) {
                errorMsg = 'Network error during logout, but local logout successful';
            }

            showError(errorMsg);
        } finally {
            // Clear local storage
            localStorage.removeItem('authToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('userData');
            localStorage.removeItem('token');

            // Update state
            setUser(null);
            setIsAuthenticated(false);

            setLoading(false);
            // Navigation will be handled by the component calling logout
        }
    };

    // ==================== CHECK AUTH STATUS ====================
    const checkAuth = async () => {
        const token = localStorage.getItem('authToken');
        if (token) {
            const loadingToast = showLoading('Checking authentication status...');
            try {
                await getUser();
                toast.dismiss(loadingToast);
            } catch (error) {
                toast.dismiss(loadingToast);
                showError('Authentication check failed');
                setLoading(false);
            }
        } else {
            setIsAuthenticated(false);
            setUser(null);
            setLoading(false);
        }
    };

    // ==================== ON MOUNT ====================
    useEffect(() => {
        checkAuth();
    }, []);

    // ==================== CONTEXT VALUE ====================
    const value = {
        user,
        isAuthenticated,
        loading,
        error,
        login,
        logout,
        getUser,
        checkAuth,
        setUser,
        setError
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
