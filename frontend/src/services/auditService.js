import axios from 'axios';
import { apiUrl } from '../apiBase';

const API_URL = apiUrl('/api/audit-logs');

export const getAuditLogs = async (page = 1, perPage = 15, filters = {}) => {
    try {
        const params = { page, per_page: perPage, ...filters };
        const response = await axios.get(API_URL, { params });
        return response.data;
    } catch (error) {
        throw error.response?.data || { detail: 'Gagal mengambil data audit log.' };
    }
};

export const getAuditStats = async () => {
    try {
        const response = await axios.get(`${API_URL}/stats`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { detail: 'Gagal mengambil statistik audit.' };
    }
};

export const seedAuditLogs = async () => {
    try {
        const response = await axios.post(`${API_URL}/seed`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { detail: 'Gagal seed data audit.' };
    }
};

export const deleteAuditLog = async (logId) => {
    try {
        const response = await axios.delete(`${API_URL}/${logId}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { detail: 'Gagal menghapus audit log.' };
    }
};

export const clearAllAuditLogs = async () => {
    try {
        const response = await axios.delete(`${API_URL}/clear`);
        return response.data;
    } catch (error) {
        throw error.response?.data || { detail: 'Gagal menghapus seluruh audit log.' };
    }
};

export const exportAuditLogsCsv = async (filters = {}) => {
    try {
        const response = await axios.get(`${API_URL}/export`, {
            params: filters,
            responseType: 'blob'
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        throw error.response?.data || { detail: 'Gagal export audit log.' };
    }
};
