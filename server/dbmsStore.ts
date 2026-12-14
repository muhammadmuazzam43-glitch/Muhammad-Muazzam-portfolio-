import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  DbmsComputedSummary,
  DbmsInventoryDatabase,
  DbMovementType,
} from '../src/types/dbms.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_DIR = path.resolve(__dirname, '..', 'workspace');
const DBMS_FILE_PATH = path.resolve(WORKSPACE_DIR, 'inventory-db.json');

function getSafeDbPath(): string {
  if (!DBMS_FILE_PATH.startsWith(WORKSPACE_DIR + path.sep)) {
    throw new Error('Invalid DBMS storage path.');
  }
  return DBMS_FILE_PATH;
}

function addDaysIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function createInitialDbmsData(): DbmsInventoryDatabase {
  const now = new Date().toISOString();
  return {
    categories: [
      { category_id: 1, category_name: 'Dairy & Cold Chain' },
      { category_id: 2, category_name: 'Dry Staples & Grains' },
      { category_id: 3, category_name: 'Beverages' },
      { category_id: 4, category_name: 'Personal Care' },
    ],
    warehouses: [
      { warehouse_id: 1, warehouse_name: 'Multan Central Hub A', city: 'Multan' },
      { warehouse_id: 2, warehouse_name: 'South Punjab Depot B', city: 'Multan' },
    ],
    suppliers: [
      { supplier_id: 1, supplier_name: 'Indus Dairy Cooperative', avg_lead_days: 2.2, on_time_rate: 96, is_active: true },
      { supplier_id: 2, supplier_name: 'Chenab Agro Mills', avg_lead_days: 4.5, on_time_rate: 92, is_active: true },
      { supplier_id: 3, supplier_name: 'Ravi Beverage Distributors', avg_lead_days: 5.8, on_time_rate: 88, is_active: true },
      { supplier_id: 4, supplier_name: 'National Care Logistics', avg_lead_days: 8.5, on_time_rate: 84, is_active: true },
    ],
    products: [
      {
        product_id: 1,
        sku_code: 'SKU-DAIRY-101',
        product_name: 'UHT Full Cream Milk 1L',
        category_id: 1,
        supplier_id: 1,
        unit_price: 290,
        reorder_point: 40,
      },
      {
        product_id: 2,
        sku_code: 'SKU-GRAIN-204',
        product_name: 'Basmati Rice 5kg Pack',
        category_id: 2,
        supplier_id: 2,
        unit_price: 1650,
        reorder_point: 25,
      },
      {
        product_id: 3,
        sku_code: 'SKU-BEV-309',
        product_name: 'Citrus Mineral Drink 500ml',
        category_id: 3,
        supplier_id: 3,
        unit_price: 110,
        reorder_point: 60,
      },
      {
        product_id: 4,
        sku_code: 'SKU-CARE-412',
        product_name: 'Herbal Hand Wash 250ml',
        category_id: 4,
        supplier_id: 4,
        unit_price: 420,
        reorder_point: 20,
      },
      {
        product_id: 5,
        sku_code: 'SKU-DAIRY-118',
        product_name: 'Cultured Yogurt Tub 500g',
        category_id: 1,
        supplier_id: 1,
        unit_price: 240,
        reorder_point: 30,
      },
    ],
    product_batches: [
      {
        batch_id: 1,
        batch_code: 'B-MLK-2612A',
        product_id: 1,
        warehouse_id: 1,
        expiry_date: addDaysIso(12),
        qty_available: 18,
      },
      {
        batch_id: 2,
        batch_code: 'B-MLK-2702B',
        product_id: 1,
        warehouse_id: 2,
        expiry_date: addDaysIso(64),
        qty_available: 16,
      },
      {
        batch_id: 3,
        batch_code: 'B-RIC-2708A',
        product_id: 2,
        warehouse_id: 1,
        expiry_date: addDaysIso(210),
        qty_available: 48,
      },
      {
        batch_id: 4,
        batch_code: 'B-BEV-2701A',
        product_id: 3,
        warehouse_id: 2,
        expiry_date: addDaysIso(24),
        qty_available: 45,
      },
      {
        batch_id: 5,
        batch_code: 'B-CAR-2711A',
        product_id: 4,
        warehouse_id: 1,
        expiry_date: addDaysIso(320),
        qty_available: 32,
      },
      {
        batch_id: 6,
        batch_code: 'B-YOG-2612A',
        product_id: 5,
        warehouse_id: 1,
        expiry_date: addDaysIso(7),
        qty_available: 22,
      },
    ],
    stock_movements: [
      {
        movement_id: 1,
        batch_id: 1,
        movement_type: 'IN',
        quantity_delta: 30,
        actor_role: 'warehouse_clerk',
        reference_note: 'PO-1041 Goods Receipt',
        recorded_at: now,
      },
      {
        movement_id: 2,
        batch_id: 1,
        movement_type: 'OUT',
        quantity_delta: -12,
        actor_role: 'pos_operator',
        reference_note: 'SALE-9001 Retail Dispatch',
        recorded_at: now,
      },
      {
        movement_id: 3,
        batch_id: 2,
        movement_type: 'IN',
        quantity_delta: 16,
        actor_role: 'warehouse_clerk',
        reference_note: 'PO-1044 Depot Transfer Receipt',
        recorded_at: now,
      },
      {
        movement_id: 4,
        batch_id: 3,
        movement_type: 'IN',
        quantity_delta: 60,
        actor_role: 'warehouse_clerk',
        reference_note: 'PO-1045 Mill Delivery',
        recorded_at: now,
      },
      {
        movement_id: 5,
        batch_id: 3,
        movement_type: 'OUT',
        quantity_delta: -12,
        actor_role: 'pos_operator',
        reference_note: 'SALE-9002 Wholesale Order',
        recorded_at: now,
      },
      {
        movement_id: 6,
        batch_id: 4,
        movement_type: 'IN',
        quantity_delta: 45,
        actor_role: 'warehouse_clerk',
        reference_note: 'PO-1048 Beverage Receipt',
        recorded_at: now,
      },
      {
        movement_id: 7,
        batch_id: 5,
        movement_type: 'IN',
        quantity_delta: 32,
        actor_role: 'warehouse_clerk',
        reference_note: 'PO-1050 Care Restock',
        recorded_at: now,
      },
      {
        movement_id: 8,
        batch_id: 6,
        movement_type: 'IN',
        quantity_delta: 28,
        actor_role: 'warehouse_clerk',
        reference_note: 'PO-1052 Fresh Cold Batch',
        recorded_at: now,
      },
      {
        movement_id: 9,
        batch_id: 6,
        movement_type: 'OUT',
        quantity_delta: -6,
        actor_role: 'pos_operator',
        reference_note: 'SALE-9003 Morning Dispatch',
        recorded_at: now,
      },
    ],
    sales_transactions: [
      {
        sale_id: 1,
        warehouse_id: 1,
        batch_id: 1,
        product_id: 1,
        quantity_sold: 12,
        total_amount: 3480,
        sold_at: now,
      },
      {
        sale_id: 2,
        warehouse_id: 1,
        batch_id: 3,
        product_id: 2,
        quantity_sold: 12,
        total_amount: 19800,
        sold_at: now,
      },
      {
        sale_id: 3,
        warehouse_id: 1,
        batch_id: 6,
        product_id: 5,
        quantity_sold: 6,
        total_amount: 1440,
        sold_at: now,
      },
    ],
    lastUpdatedAt: now,
  };
}

export function readDbmsDatabase(): DbmsInventoryDatabase {
  try {
    const filePath = getSafeDbPath();
    if (!fs.existsSync(filePath)) {
      const initial = createInitialDbmsData();
      writeDbmsDatabase(initial);
      return initial;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as DbmsInventoryDatabase;
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.product_batches)) {
      const initial = createInitialDbmsData();
      writeDbmsDatabase(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createInitialDbmsData();
  }
}

export function writeDbmsDatabase(next: DbmsInventoryDatabase): void {
  if (!fs.existsSync(WORKSPACE_DIR)) {
    fs.mkdirSync(WORKSPACE_DIR, { recursive: true });
  }
  const filePath = getSafeDbPath();
  fs.writeFileSync(filePath, JSON.stringify(next, null, 2), 'utf-8');
}

export function computeDbmsSummary(db: DbmsInventoryDatabase): DbmsComputedSummary {
  const categoryMap = new Map(db.categories.map((c) => [c.category_id, c.category_name]));
  const supplierMap = new Map(db.suppliers.map((s) => [s.supplier_id, s.supplier_name]));
  const warehouseMap = new Map(db.warehouses.map((w) => [w.warehouse_id, w.warehouse_name]));
  const productMap = new Map(db.products.map((p) => [p.product_id, p]));

  const ledgerByBatch = new Map<number, number>();
  for (const mv of db.stock_movements) {
    ledgerByBatch.set(mv.batch_id, (ledgerByBatch.get(mv.batch_id) || 0) + mv.quantity_delta);
  }

  const reconciliationRows = db.product_batches.map((b) => {
    const prod = productMap.get(b.product_id);
    const ledgerSum = ledgerByBatch.get(b.batch_id) || 0;
    return {
      batch_id: b.batch_id,
      batch_code: b.batch_code,
      product_name: prod?.product_name || `Product #${b.product_id}`,
      stored_qty: b.qty_available,
      ledger_sum: ledgerSum,
      reconciled: b.qty_available === ledgerSum,
    };
  });

  const qtyByProduct = new Map<number, number>();
  for (const b of db.product_batches) {
    qtyByProduct.set(b.product_id, (qtyByProduct.get(b.product_id) || 0) + b.qty_available);
  }

  const restockAlerts = db.products
    .map((p) => {
      const totalQty = qtyByProduct.get(p.product_id) || 0;
      return {
        product_id: p.product_id,
        sku_code: p.sku_code,
        product_name: p.product_name,
        category_name: categoryMap.get(p.category_id) || 'General',
        supplier_name: supplierMap.get(p.supplier_id) || 'Vendor',
        total_qty: totalQty,
        reorder_point: p.reorder_point,
        shortfall: Math.max(0, p.reorder_point - totalQty),
      };
    })
    .filter((row) => row.total_qty <= row.reorder_point)
    .sort((a, b) => b.shortfall - a.shortfall);

  const todayMs = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const expiryAlerts = db.product_batches
    .map((b) => {
      const prod = productMap.get(b.product_id);
      const expMs = new Date(b.expiry_date).getTime();
      const daysRemaining = Math.ceil((expMs - todayMs) / (1000 * 60 * 60 * 24));
      return {
        batch_id: b.batch_id,
        batch_code: b.batch_code,
        product_name: prod?.product_name || `Product #${b.product_id}`,
        warehouse_name: warehouseMap.get(b.warehouse_id) || 'Warehouse',
        expiry_date: b.expiry_date,
        days_remaining: daysRemaining,
        qty_available: b.qty_available,
      };
    })
    .filter((b) => b.days_remaining <= 35 && b.qty_available > 0)
    .sort((a, b) => a.days_remaining - b.days_remaining);

  const totalUnits = db.product_batches.reduce((acc, b) => acc + b.qty_available, 0);

  return {
    totalProducts: db.products.length,
    totalBatches: db.product_batches.length,
    totalUnits,
    lowStockCount: restockAlerts.length,
    nearExpiryCount: expiryAlerts.length,
    allBatchesReconciled: reconciliationRows.every((r) => r.reconciled),
    reconciliationRows,
    restockAlerts,
    expiryAlerts,
  };
}

export function executeAddProductTransaction(input: {
  skuCode: string;
  productName: string;
  categoryId: number;
  supplierId: number;
  unitPrice: number;
  reorderPoint: number;
  initialQty: number;
  warehouseId: number;
  expiryDate: string;
}):
  | { ok: true; db: DbmsInventoryDatabase; sqlExecuted: string; tablesTouched: string[]; message: string }
  | { ok: false; statusCode: number; error: string; sqlExecuted: string } {
  const db = readDbmsDatabase();
  const sku = input.skuCode.trim().toUpperCase();
  const name = input.productName.trim();

  if (!sku || sku.length < 3 || sku.length > 32) {
    return {
      ok: false,
      statusCode: 400,
      error: 'CHECK constraint failed: sku_code must be between 3 and 32 characters.',
      sqlExecuted: 'ROLLBACK; -- Invalid sku_code length',
    };
  }
  if (!name || name.length < 2) {
    return {
      ok: false,
      statusCode: 400,
      error: 'NOT NULL constraint failed: product_name is required.',
      sqlExecuted: 'ROLLBACK; -- NULL/empty product_name rejected',
    };
  }
  if (db.products.some((p) => p.sku_code.toUpperCase() === sku)) {
    return {
      ok: false,
      statusCode: 409,
      error: `UNIQUE constraint violation on products(sku_code): "${sku}" already exists.`,
      sqlExecuted: `ROLLBACK; -- duplicate key value violates unique constraint "products_sku_code_key" (${sku})`,
    };
  }
  if (!db.categories.some((c) => c.category_id === input.categoryId)) {
    return {
      ok: false,
      statusCode: 400,
      error: `FOREIGN KEY violation: category_id=${input.categoryId} does not exist in categories.`,
      sqlExecuted: 'ROLLBACK; -- fk_products_category violation',
    };
  }
  if (!db.suppliers.some((s) => s.supplier_id === input.supplierId)) {
    return {
      ok: false,
      statusCode: 400,
      error: `FOREIGN KEY violation: supplier_id=${input.supplierId} does not exist in suppliers.`,
      sqlExecuted: 'ROLLBACK; -- fk_products_supplier violation',
    };
  }
  if (input.unitPrice < 0 || input.reorderPoint < 0 || input.initialQty < 0) {
    return {
      ok: false,
      statusCode: 400,
      error: 'CHECK constraint violation: price, reorder_point, and quantity must be >= 0.',
      sqlExecuted: 'ROLLBACK; -- CHECK (unit_price >= 0 AND reorder_point >= 0 AND qty_available >= 0)',
    };
  }

  const nextProductId = Math.max(0, ...db.products.map((p) => p.product_id)) + 1;
  const now = new Date().toISOString();

  db.products.push({
    product_id: nextProductId,
    sku_code: sku,
    product_name: name,
    category_id: input.categoryId,
    supplier_id: input.supplierId,
    unit_price: Math.round(input.unitPrice),
    reorder_point: Math.round(input.reorderPoint),
  });

  const tablesTouched = ['products'];
  let batchNote = '';

  if (input.initialQty > 0) {
    const nextBatchId = Math.max(0, ...db.product_batches.map((b) => b.batch_id)) + 1;
    const nextMovementId = Math.max(0, ...db.stock_movements.map((m) => m.movement_id)) + 1;
    const batchCode = `B-${sku.replace(/[^A-Z0-9]/g, '').slice(-5)}-${nextBatchId}`;
    const safeExpiry = /^\d{4}-\d{2}-\d{2}$/.test(input.expiryDate)
      ? input.expiryDate
      : addDaysIso(90);

    db.product_batches.push({
      batch_id: nextBatchId,
      batch_code: batchCode,
      product_id: nextProductId,
      warehouse_id: db.warehouses.some((w) => w.warehouse_id === input.warehouseId)
        ? input.warehouseId
        : 1,
      expiry_date: safeExpiry,
      qty_available: Math.round(input.initialQty),
    });

    db.stock_movements.push({
      movement_id: nextMovementId,
      batch_id: nextBatchId,
      movement_type: 'IN',
      quantity_delta: Math.round(input.initialQty),
      actor_role: 'inventory_manager',
      reference_note: `INIT-SKU-${sku} Opening Stock`,
      recorded_at: now,
    });

    tablesTouched.push('product_batches', 'stock_movements');
    batchNote = `\nINSERT INTO product_batches (product_id, warehouse_id, expiry_date, qty_available) VALUES ($6, $7, $8, $9);\nINSERT INTO stock_movements (batch_id, movement_type, quantity_delta, reference_note) VALUES ($10, 'IN', $9, 'Opening Stock');`;
  }

  db.lastUpdatedAt = now;
  writeDbmsDatabase(db);

  const sqlExecuted = `BEGIN;\nINSERT INTO products (sku_code, product_name, category_id, supplier_id, unit_price, reorder_point)\nVALUES ('${sku}', '${name.replace(/'/g, "''")}', ${input.categoryId}, ${input.supplierId}, ${Math.round(input.unitPrice)}, ${Math.round(input.reorderPoint)});${batchNote}\nCOMMIT;`;

  return {
    ok: true,
    db,
    sqlExecuted,
    tablesTouched,
    message: `Added ${name} (${sku}) atomically and updated ledger.`,
  };
}

export function executeStockMovementTransaction(input: {
  batchId: number;
  movementType: DbMovementType;
  quantity: number;
  actorRole: string;
  referenceNote: string;
}):
  | { ok: true; db: DbmsInventoryDatabase; sqlExecuted: string; tablesTouched: string[]; message: string }
  | { ok: false; statusCode: number; error: string; sqlExecuted: string } {
  const db = readDbmsDatabase();
  const batch = db.product_batches.find((b) => b.batch_id === input.batchId);

  if (!batch) {
    return {
      ok: false,
      statusCode: 404,
      error: `FOREIGN KEY violation: batch_id=${input.batchId} not found in product_batches.`,
      sqlExecuted: `BEGIN;\nSELECT qty_available FROM product_batches WHERE batch_id = ${input.batchId} FOR UPDATE;\nROLLBACK; -- Batch not found`,
    };
  }

  const qty = Math.round(input.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return {
      ok: false,
      statusCode: 400,
      error: 'CHECK constraint violation: transaction quantity must be > 0.',
      sqlExecuted: 'ROLLBACK; -- Invalid quantity <= 0',
    };
  }

  if (input.actorRole === 'report_viewer') {
    return {
      ok: false,
      statusCode: 403,
      error: 'RBAC Permission Denied: role "report_viewer" has SELECT-only privilege and cannot mutate stock.',
      sqlExecuted: `SET ROLE report_viewer;\nUPDATE product_batches SET qty_available = qty_available - ${qty} WHERE batch_id = ${batch.batch_id};\n-- ERROR: permission denied for table product_batches`,
    };
  }

  const product = db.products.find((p) => p.product_id === batch.product_id);
  const delta = input.movementType === 'IN' ? qty : -qty;

  if (batch.qty_available + delta < 0) {
    return {
      ok: false,
      statusCode: 409,
      error: `ATOMIC ROLLBACK: Insufficient locked stock on batch ${batch.batch_code} (Available: ${batch.qty_available}, Requested: ${qty}). Overselling prevented by CHECK (qty_available >= 0).`,
      sqlExecuted: `BEGIN;\nSELECT qty_available FROM product_batches WHERE batch_id = ${batch.batch_id} FOR UPDATE; -- locked qty = ${batch.qty_available}\n-- Validation failed: ${batch.qty_available} < ${qty}\nROLLBACK;`,
    };
  }

  const now = new Date().toISOString();
  batch.qty_available += delta;

  const nextMovementId = Math.max(0, ...db.stock_movements.map((m) => m.movement_id)) + 1;
  const cleanNote =
    input.referenceNote.trim() ||
    `${input.movementType === 'IN' ? 'PO-RECEIPT' : input.movementType === 'OUT' ? 'POS-SALE' : 'EXPIRED-WRITEOFF'}-${nextMovementId}`;

  db.stock_movements.unshift({
    movement_id: nextMovementId,
    batch_id: batch.batch_id,
    movement_type: input.movementType,
    quantity_delta: delta,
    actor_role: input.actorRole || 'pos_operator',
    reference_note: cleanNote,
    recorded_at: now,
  });

  const tablesTouched = ['product_batches', 'stock_movements'];
  let saleSql = '';

  if (input.movementType === 'OUT' && product) {
    const nextSaleId = Math.max(0, ...db.sales_transactions.map((s) => s.sale_id)) + 1;
    const totalAmount = qty * product.unit_price;
    db.sales_transactions.unshift({
      sale_id: nextSaleId,
      warehouse_id: batch.warehouse_id,
      batch_id: batch.batch_id,
      product_id: product.product_id,
      quantity_sold: qty,
      total_amount: totalAmount,
      sold_at: now,
    });
    tablesTouched.push('sales_transactions');
    saleSql = `\nINSERT INTO sales_transactions (warehouse_id, batch_id, product_id, quantity_sold, total_amount)\nVALUES (${batch.warehouse_id}, ${batch.batch_id}, ${product.product_id}, ${qty}, ${totalAmount});`;
  }

  db.lastUpdatedAt = now;
  writeDbmsDatabase(db);

  const sqlExecuted = `BEGIN;\nSELECT qty_available FROM product_batches WHERE batch_id = ${batch.batch_id} FOR UPDATE;\nUPDATE product_batches SET qty_available = qty_available + (${delta}) WHERE batch_id = ${batch.batch_id};\nINSERT INTO stock_movements (batch_id, movement_type, quantity_delta, actor_role, reference_note)\nVALUES (${batch.batch_id}, '${input.movementType}', ${delta}, '${input.actorRole}', '${cleanNote.replace(/'/g, "''")}');${saleSql}\nCOMMIT;`;

  return {
    ok: true,
    db,
    sqlExecuted,
    tablesTouched,
    message: `${input.movementType} movement (${delta > 0 ? `+${delta}` : delta} units) committed on ${batch.batch_code} and reconciled with ledger.`,
  };
}
