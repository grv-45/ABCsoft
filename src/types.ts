export interface Product {
    sku: string;
    name: string;
    category: string;
    purchaseDate: string;
    unitPrice: number;
    quantity: number;
}

export interface SummaryStats {
    totalProducts: number;
    totalInventoryValue: number;
    averageStockAge: number;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    error?: string;
}
