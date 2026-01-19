import React, { useState, useMemo } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Search, Inbox } from 'lucide-react';
import type { Product } from '../types';
import { calculateStockAge, formatDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatUtils';

interface ProductTableProps {
    products: Product[];
    loading: boolean;
}

type SortField = keyof Product | 'stockAge';
type SortDirection = 'asc' | 'desc';

const ProductTable: React.FC<ProductTableProps> = ({ products, loading }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [sortField, setSortField] = useState<SortField>('purchaseDate');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [searchTerm, setSearchTerm] = useState('');

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const filteredAndSortedProducts = useMemo(() => {
        let processed = [...products];

        // Search
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            processed = processed.filter(p =>
                p.name.toLowerCase().includes(lowerTerm) ||
                p.sku.toLowerCase().includes(lowerTerm) ||
                p.category.toLowerCase().includes(lowerTerm)
            );
        }

        // Sort
        processed.sort((a, b) => {
            let valA: any = a[sortField as keyof Product];
            let valB: any = b[sortField as keyof Product];

            // Handle computed stockAge
            if (sortField === 'stockAge') {
                valA = calculateStockAge(a.purchaseDate);
                valB = calculateStockAge(b.purchaseDate);
            }

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });

        return processed;
    }, [products, sortField, sortDirection, searchTerm]);

    // Pagination
    const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentProducts = filteredAndSortedProducts.slice(startIndex, startIndex + itemsPerPage);

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex justify-center items-center min-h-[400px]">
                <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="text-gray-500">Loading inventory...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Table Header / Toolbar */}
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="text-lg font-bold text-gray-800">Product Inventory</h2>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                            {[
                                { key: 'sku', label: 'SKU' },
                                { key: 'name', label: 'Product Name' },
                                { key: 'category', label: 'Category' },
                                { key: 'purchaseDate', label: 'Purchase Date' },
                                { key: 'unitPrice', label: 'Unit Price' },
                                { key: 'quantity', label: 'Qty' },
                                { key: 'stockAge', label: 'Stock Age' },
                            ].map((col) => (
                                <th
                                    key={col.key}
                                    onClick={() => handleSort(col.key as SortField)}
                                    className="px-6 py-4 cursor-pointer hover:bg-gray-50 transition-colors group"
                                >
                                    <div className="flex items-center gap-1">
                                        {col.label}
                                        <ArrowUpDown size={14} className={`text-gray-300 group-hover:text-indigo-500 ${sortField === col.key ? 'text-indigo-600' : ''}`} />
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {currentProducts.length > 0 ? (
                            currentProducts.map((product) => (
                                <tr key={product.sku} className="hover:bg-gray-50/80 transition-colors text-sm text-gray-700">
                                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{product.sku}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{product.name}</td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                                            {product.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">{formatDate(product.purchaseDate)}</td>
                                    <td className="px-6 py-4 font-medium">{formatCurrency(product.unitPrice)}</td>
                                    <td className="px-6 py-4">
                                        <div className={`font-medium ${product.quantity < 10 ? 'text-red-600' : 'text-gray-700'}`}>
                                            {product.quantity}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {calculateStockAge(product.purchaseDate)} days
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                                    <div className="flex flex-col items-center gap-2">
                                        <Inbox size={48} className="text-gray-200" />
                                        <p>No products found.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                        Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredAndSortedProducts.length)}</span> of <span className="font-medium">{filteredAndSortedProducts.length}</span> results
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductTable;
