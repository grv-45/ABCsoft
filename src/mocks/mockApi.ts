import { mockProducts } from './products';
import { calculateStockAge } from '../utils/dateUtils';
import type { SummaryStats } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
    getProducts: async () => {
        await delay(500);
        const productsWithAge = mockProducts.map(p => ({
            ...p,
            stockAgeDays: calculateStockAge(p.purchaseDate)
        }));
        return { data: productsWithAge };
    },

    getSummary: async () => {
        await delay(500);
        const totalProducts = mockProducts.length;
        const totalInventoryValue = mockProducts.reduce((sum, p) => sum + (p.unitPrice * p.quantity), 0);

        const totalAge = mockProducts.reduce((sum, p) => sum + calculateStockAge(p.purchaseDate), 0);
        const averageStockAge = totalProducts > 0 ? totalAge / totalProducts : 0;

        const stats: SummaryStats = {
            totalProducts,
            totalInventoryValue,
            averageStockAge
        };

        return { data: stats };
    },

    importData: async (formData: FormData) => {
        await delay(500);
        const file = formData.get('file') as File;

        if (file && file.name.toLowerCase().includes('duplicate')) {
            const error: any = new Error('Duplicate Product SKU and Purchase Date found');
            error.response = {
                data: { message: 'Duplicate Product SKU and Purchase Date found' }
            };
            throw error;
        }

        return { data: { message: "File imported successfully" } };
    }
};
