// services/axios.js — pre-configured Axios HTTP client used by every Vue component.
// baseURL is injected at build time via Vite's define plugin (__API_URL__).
// The request interceptor automatically attaches the Bearer token stored in localStorage
// so all API calls are authenticated without repeating the header in every component.
import axios from "axios";

const instance = axios.create({
    baseURL: __API_URL__, // resolved at build time from vite.config.js (e.g. "http://localhost:3000")
    timeout: 1000 * 5,   // fail requests that take longer than 5 seconds
});

// Request interceptor: attach saved auth token to every outbound HTTP request.
// The token is the 16-char hex identifier returned by POST /session.
instance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers['Authorization'] = 'Bearer ' + token;
        }

        return config
    },

    (error) => {
        return Promise.reject(error);
    }
)

export default instance;