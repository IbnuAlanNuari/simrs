import axios from 'axios';
import { apiUrl } from '../apiBase';

const API_URL = apiUrl('/api/rawat-jalan/patients');

export const getRawatJalanPatients = async ({ namaPasien = '', noRm = '', limit = 50 } = {}) => {
  try {
    const params = { limit };
    if (namaPasien?.trim()) params.nama_pasien = namaPasien.trim();
    if (noRm?.trim()) params.no_rm = noRm.trim();
    const response = await axios.get(API_URL, { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { detail: 'Gagal mengambil data rawat jalan.' };
  }
};
