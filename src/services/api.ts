import axios from 'axios';
import { mockApi } from '../mocks/mockApi';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
// Use string comparison because env vars are strings
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

const realProductApi = {
    getSummary: () => api.get('/products/summary'),
    getProducts: (params?: any) => api.get('/products', { params }),
    importData: (formData: FormData) => api.post('/products/import', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
};

// Log for debugging
console.log('Using Mock API:', USE_MOCK_API);

export const productApi = USE_MOCK_API ? mockApi : realProductApi;

export default api;
