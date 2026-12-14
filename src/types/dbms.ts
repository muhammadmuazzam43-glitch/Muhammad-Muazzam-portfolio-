export interface DbCategory {
  category_id: number;
  category_name: string;
}

export interface DbWarehouse {
  warehouse_id: number;
  warehouse_name: string;
  city: string;
}

export interface DbSupplier {
  supplier_id: number;
  supplier_name: string;
  avg_lead_days: number;
  on_time_rate: number;
  is_active: boolean;
}

export interface DbProduct {
  product_id: number;
  sku_code: string;
  product_name: string;
  category_id: number;
  supplier_id: number;
  unit_price: number;
  reorder_point: number;
}

export interface DbProductBatch {
  batch_id: number;
  batch_code: string;
  product_id: number;
  warehouse_id: number;
  expiry_date: string;
  qty_available: number;
}

export type DbMovementType = 'IN' | 'OUT' | 'EXPIRED';

export interface DbStockMovement {
  movement_id: number;
  batch_id: number;
  movement_type: DbMovementType;
  quantity_delta: number;
  actor_role: string;
  reference_note: string;
  recorded_at: string;
}

export interface DbSalesTransaction {
  sale_id: number;
  warehouse_id: number;
  batch_id: number;
  product_id: number;
  quantity_sold: number;
  total_amount: number;
  sold_at: string;
}

export interface DbmsInventoryDatabase {
  categories: DbCategory[];
  warehouses: DbWarehouse[];
  suppliers: DbSupplier[];
  products: DbProduct[];
  product_batches: DbProductBatch[];
  stock_movements: DbStockMovement[];
  sales_transactions: DbSalesTransaction[];
  lastUpdatedAt: string;
}

export interface DbmsReconciliationItem {
  batch_id: number;
  batch_code: string;
  product_name: string;
  stored_qty: number;
  ledger_sum: number;
  reconciled: boolean;
}

export interface DbmsRestockAlert {
  product_id: number;
  sku_code: string;
  product_name: string;
  category_name: string;
  supplier_name: string;
  total_qty: number;
  reorder_point: number;
  shortfall: number;
}

export interface DbmsExpiryAlert {
  batch_id: number;
  batch_code: string;
  product_name: string;
  warehouse_name: string;
  expiry_date: string;
  days_remaining: number;
  qty_available: number;
}

export interface DbmsComputedSummary {
  totalProducts: number;
  totalBatches: number;
  totalUnits: number;
  lowStockCount: number;
  nearExpiryCount: number;
  allBatchesReconciled: boolean;
  reconciliationRows: DbmsReconciliationItem[];
  restockAlerts: DbmsRestockAlert[];
  expiryAlerts: DbmsExpiryAlert[];
}

export interface DbmsStateResponse {
  ok: boolean;
  db: DbmsInventoryDatabase;
  summary: DbmsComputedSummary;
}

export interface DbmsOperationResponse {
  ok: boolean;
  message: string;
  sqlExecuted: string;
  tablesTouched: string[];
  db?: DbmsInventoryDatabase;
  summary?: DbmsComputedSummary;
  error?: string;
}
