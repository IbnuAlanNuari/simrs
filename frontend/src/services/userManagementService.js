import axios from 'axios';
import { apiUrl } from '../apiBase';

const API_URL = apiUrl('/api/users');

export const getUsers = async (page = 1, perPage = 15, filters = {}) => {
  try {
    const params = { page, per_page: perPage, ...filters };
    const response = await axios.get(API_URL, { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { detail: 'Gagal mengambil data pengguna.' };
  }
};
