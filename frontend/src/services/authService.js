import axios from 'axios';
import { apiUrl } from '../apiBase';

const AUTH_BASE = apiUrl('/api/auth');

export const login = async (username, password) => {
    try {
        const response = await axios.post(`${AUTH_BASE}/login`, {
            username,
            password,
        });
        return response.data;
    } catch (error) {
        const data = error.response?.data;
        if (typeof data === 'string') {
            const err = new Error(data);
            err.detail = data;
            throw err;
        }
        if (data && typeof data === 'object') {
            let msg = data.message || data.detail || error.message;
            if (Array.isArray(data.detail)) {
                const parts = data.detail.map((d) => d.msg || d.message || String(d)).filter(Boolean);
                if (parts.length) msg = parts.join(' ');
            }
            const err = new Error(typeof msg === 'string' ? msg : error.message);
            err.detail = typeof data.detail === 'string' ? data.detail : data.message || err.message;
            err.status = error.response?.status;
            throw err;
        }
        throw new Error(error.message || 'Gagal menghubungi server.');
    }
};
