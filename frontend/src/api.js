import axios from 'axios';

// Create a custom axios instance
const api = axios.create({
    baseURL: 'http://localhost:5000/api'
});

// Before EVERY request, attach the token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// After EVERY response, check if token expired
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid — force logout
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/'; // Redirect to login
        }
        return Promise.reject(error);
    }
);

export default api;