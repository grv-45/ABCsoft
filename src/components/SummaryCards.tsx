import React from 'react';
import { Package, DollarSign, Clock } from 'lucide-react';
import type { SummaryStats } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatUtils';

interface SummaryCardsProps {
    stats: SummaryStats | null;
    loading: boolean;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ stats, loading }) => {
    const cards = [
        {
            label: 'Total Products',
            value: stats ? formatNumber(stats.totalProducts) : '-',
            icon: Package,
            color: 'bg-blue-500',
        },
        {
            label: 'Total Value',
            value: stats ? formatCurrency(stats.totalInventoryValue) : '-',
            icon: DollarSign,
            color: 'bg-green-500',
        },
        {
            label: 'Avg Stock Age',
            value: stats ? `${Math.round(stats.averageStockAge)} days` : '-',
            icon: Clock,
            color: 'bg-purple-500',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {cards.map((card, index) => (
                <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center">
                    <div className={`${card.color} p-4 rounded-lg text-white mr-5 shadow-md`}>
                        <card.icon size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">{card.label}</p>
                        {loading ? (
                            <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-2"></div>
                        ) : (
                            <h3 className="text-2xl font-bold text-gray-800 mt-1">{card.value}</h3>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SummaryCards;
