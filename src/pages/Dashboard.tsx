import React, { useEffect, useState, useCallback } from 'react';
import { LayoutDashboard, CloudOff } from 'lucide-react';
import SummaryCards from '../components/SummaryCards';
import ProductTable from '../components/ProductTable';
import FileUpload from '../components/FileUpload';
import { productApi } from '../services/api';
import type { Product, SummaryStats } from '../types';

const Dashboard: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [stats, setStats] = useState<SummaryStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch both in parallel
            const [productsRes, statsRes] = await Promise.all([
                productApi.getProducts(),
                productApi.getSummary()
            ]);

            // Handle axios response structure (res.data)
            // Assuming backend returns array directly or { data: [] }
            // Adjusting based on standard axios + strict types
            const productsData = Array.isArray(productsRes.data) ? productsRes.data : productsRes.data.data || [];
            const statsData = statsRes.data.data || statsRes.data;

            setProducts(productsData);
            setStats(statsData);
        } catch (err: any) {
            console.error('Failed to fetch data', err);
            // For demo purposes, we do NOT want to show a scary error if the backend isn't real yet.
            // But the prompt says "Gracefully display API errors".
            setError('Unable to retrieve inventory data. Please check your connection or try again later.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Handler to refresh data after upload
    const handleUploadSuccess = () => {
        fetchData();
    };

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Top Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-indigo-700">
                        <LayoutDashboard size={24} />
                        <h1 className="text-xl font-bold tracking-tight text-gray-900">Product Inventory Management</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Could put user profile here */}
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Actions Row */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                        <p className="text-gray-500 mt-1">Overview of your current stock and value.</p>
                    </div>
                    <FileUpload onUploadSuccess={handleUploadSuccess} />
                </div>

                {/* Global Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8 flex items-center gap-3 text-red-700">
                        <CloudOff size={24} />
                        <p className="font-medium">{error}</p>
                        <button
                            onClick={fetchData}
                            className="ml-auto text-sm bg-white px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors shadow-sm"
                        >
                            Retry
                        </button>
                    </div>
                )}

                <SummaryCards stats={stats} loading={loading} />

                <ProductTable products={products} loading={loading} />

            </main>
        </div>
    );
};

export default Dashboard;
