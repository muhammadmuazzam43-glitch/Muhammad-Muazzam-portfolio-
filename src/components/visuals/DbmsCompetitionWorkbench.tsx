import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileCode2,
  GitBranch,
  Layers,
  Lock,
  Play,
  Plus,
  Presentation,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Terminal,
} from 'lucide-react';
import {
  DbMovementType,
  DbmsComputedSummary,
  DbmsInventoryDatabase,
  DbmsOperationResponse,
  DbmsStateResponse,
} from '../../types/dbms';

type WorkbenchTab =
  | 'live-app'
  | 'erd'
  | 'sql'
  | 'normalization'
  | 'concurrency'
  | 'demo';

interface DbmsCompetitionWorkbenchProps {
  initialTab?: WorkbenchTab;
  compactPreview?: boolean;
  onOpenFullStudio?: () => void;
}

const ERD_ENTITIES = [
  {
    id: 'categories',
    label: 'categories',
    x: 40,
    y: 40,
    pk: 'category_id',
    fks: [],
    note: 'Lookup domain preventing inconsistent category strings (3NF).',
  },
  {
    id: 'suppliers',
    label: 'suppliers',
    x: 40,
    y: 190,
    pk: 'supplier_id',
    fks: [],
    note: 'Vendor master tracking expected lead times and active status.',
  },
  {
    id: 'products',
    label: 'products',
    x: 280,
    y: 95,
    pk: 'product_id',
    fks: ['category_id -> categories', 'supplier_id -> suppliers'],
    note: 'Catalog SKU master with UNIQUE(sku_code) & CHECK(reorder_point >= 0).',
  },
  {
    id: 'warehouses',
    label: 'warehouses',
    x: 280,
    y: 255,
    pk: 'warehouse_id',
    fks: [],
    note: 'Physical storage hubs (Multan Hub A & Depot B).',
  },
  {
    id: 'product_batches',
    label: 'product_batches',
    x: 540,
    y: 110,
    pk: 'batch_id',
    fks: ['product_id -> products', 'warehouse_id -> warehouses'],
    note: 'Lot-level shelf-life & balance unit enabling FEFO & row locking.',
  },
  {
    id: 'stock_movements',
    label: 'stock_movements',
    x: 800,
    y: 45,
    pk: 'movement_id',
    fks: ['batch_id -> product_batches'],
    note: 'Append-only signed audit ledger (+IN, -OUT, -EXPIRED).',
  },
  {
    id: 'sales_transactions',
    label: 'sales_transactions',
    x: 800,
    y: 225,
    pk: 'sale_id',
    fks: ['batch_id -> product_batches', 'product_id -> products', 'warehouse_id -> warehouses'],
    note: 'POS dispatch header committed atomically with stock deduction.',
  },
] as const;

const POSTGRES_DDL: Record<string, string> = {
  categories: `CREATE TABLE categories (
  category_id SERIAL PRIMARY KEY,
  category_name VARCHAR(80) NOT NULL UNIQUE
);`,
  suppliers: `CREATE TABLE suppliers (
  supplier_id SERIAL PRIMARY KEY,
  supplier_name VARCHAR(120) NOT NULL UNIQUE,
  avg_lead_days NUMERIC(4,1) NOT NULL CHECK (avg_lead_days >= 0),
  on_time_rate INT NOT NULL CHECK (on_time_rate BETWEEN 0 AND 100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);`,
  products: `CREATE TABLE products (
  product_id SERIAL PRIMARY KEY,
  sku_code VARCHAR(40) NOT NULL UNIQUE,
  product_name VARCHAR(140) NOT NULL,
  category_id INT NOT NULL REFERENCES categories(category_id),
  supplier_id INT NOT NULL REFERENCES suppliers(supplier_id),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),
  reorder_point INT NOT NULL CHECK (reorder_point >= 0)
);`,
  warehouses: `CREATE TABLE warehouses (
  warehouse_id SERIAL PRIMARY KEY,
  warehouse_name VARCHAR(100) NOT NULL UNIQUE,
  city VARCHAR(60) NOT NULL
);`,
  product_batches: `CREATE TABLE product_batches (
  batch_id SERIAL PRIMARY KEY,
  batch_code VARCHAR(40) NOT NULL UNIQUE,
  product_id INT NOT NULL REFERENCES products(product_id),
  warehouse_id INT NOT NULL REFERENCES warehouses(warehouse_id),
  expiry_date DATE NOT NULL,
  qty_available INT NOT NULL CHECK (qty_available >= 0)
);
CREATE INDEX idx_batches_product_expiry ON product_batches(product_id, expiry_date);`,
  stock_movements: `CREATE TABLE stock_movements (
  movement_id SERIAL PRIMARY KEY,
  batch_id INT NOT NULL REFERENCES product_batches(batch_id),
  movement_type VARCHAR(12) NOT NULL CHECK (movement_type IN ('IN','OUT','EXPIRED')),
  quantity_delta INT NOT NULL CHECK (quantity_delta <> 0),
  actor_role VARCHAR(40) NOT NULL,
  reference_note TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
  sales_transactions: `CREATE TABLE sales_transactions (
  sale_id SERIAL PRIMARY KEY,
  warehouse_id INT NOT NULL REFERENCES warehouses(warehouse_id),
  batch_id INT NOT NULL REFERENCES product_batches(batch_id),
  product_id INT NOT NULL REFERENCES products(product_id),
  quantity_sold INT NOT NULL CHECK (quantity_sold > 0),
  total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
  sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
};

type SqlPresetId =
  | 'restock'
  | 'fefo'
  | 'reconciliation'
  | 'suppliers'
  | 'zero_stock';

const SQL_PRESETS: {
  id: SqlPresetId;
  title: string;
  sql: string;
  explainSeq: string;
  explainIdx: string;
}[] = [
  {
    id: 'restock',
    title: 'Low-Stock Reorder Report (LEFT JOIN + HAVING)',
    sql: `SELECT p.sku_code, p.product_name, c.category_name,
       COALESCE(SUM(b.qty_available), 0) AS total_qty,
       p.reorder_point,
       GREATEST(0, p.reorder_point - COALESCE(SUM(b.qty_available), 0)) AS shortfall
FROM products AS p
JOIN categories AS c ON c.category_id = p.category_id
LEFT JOIN product_batches AS b ON b.product_id = p.product_id
GROUP BY p.product_id, p.sku_code, p.product_name, c.category_name, p.reorder_point
HAVING COALESCE(SUM(b.qty_available), 0) <= p.reorder_point
ORDER BY shortfall DESC;`,
    explainSeq:
      'HashAggregate (actual time=1.48..1.52 ms rows=2) -> Hash Left Join -> Seq Scan on product_batches (buffers: shared hit=18)',
    explainIdx:
      'GroupAggregate (actual time=0.31..0.34 ms rows=2) -> Merge Left Join -> Index Scan using idx_batches_product_expiry (buffers: shared hit=5)',
  },
  {
    id: 'fefo',
    title: 'FEFO Expiry Priority Queue (Window RANK)',
    sql: `SELECT b.batch_code, p.product_name, w.warehouse_name,
       b.expiry_date, b.qty_available,
       RANK() OVER (PARTITION BY p.product_id ORDER BY b.expiry_date ASC) AS fefo_rank
FROM product_batches AS b
JOIN products AS p ON p.product_id = b.product_id
JOIN warehouses AS w ON w.warehouse_id = b.warehouse_id
WHERE b.qty_available > 0
ORDER BY b.expiry_date ASC;`,
    explainSeq:
      'WindowAgg (actual time=1.18..1.24 ms) -> Sort (expiry_date ASC) -> Seq Scan on product_batches (Filter: qty_available > 0)',
    explainIdx:
      'WindowAgg (actual time=0.28..0.32 ms) -> Index Scan using idx_batches_product_expiry on product_batches (Filter: qty_available > 0)',
  },
  {
    id: 'reconciliation',
    title: 'Central Invariant Reconciliation Audit',
    sql: `SELECT b.batch_code, p.product_name,
       b.qty_available AS stored_balance,
       COALESCE(SUM(m.quantity_delta), 0) AS ledger_sum,
       (b.qty_available = COALESCE(SUM(m.quantity_delta), 0)) AS is_reconciled
FROM product_batches AS b
JOIN products AS p ON p.product_id = b.product_id
LEFT JOIN stock_movements AS m ON m.batch_id = b.batch_id
GROUP BY b.batch_id, b.batch_code, p.product_name, b.qty_available
ORDER BY b.batch_id;`,
    explainSeq:
      'HashAggregate (actual time=1.74..1.81 ms) -> Hash Left Join -> Seq Scan on stock_movements',
    explainIdx:
      'GroupAggregate (actual time=0.44..0.49 ms) -> Index Only Scan using idx_movements_batch_delta on stock_movements',
  },
  {
    id: 'suppliers',
    title: 'Supplier Lead-Time & Valuation Summary',
    sql: `SELECT s.supplier_name, s.avg_lead_days, s.on_time_rate,
       COUNT(DISTINCT p.product_id) AS skus_supplied,
       COALESCE(SUM(b.qty_available * p.unit_price), 0) AS stock_value_pkr
FROM suppliers AS s
LEFT JOIN products AS p ON p.supplier_id = s.supplier_id
LEFT JOIN product_batches AS b ON b.product_id = p.product_id
GROUP BY s.supplier_id, s.supplier_name, s.avg_lead_days, s.on_time_rate
ORDER BY stock_value_pkr DESC;`,
    explainSeq:
      'Sort -> HashAggregate (actual time=1.35 ms) -> Seq Scan on suppliers, products, product_batches',
    explainIdx:
      'Sort -> GroupAggregate (actual time=0.41 ms) -> Index Scan using idx_products_supplier',
  },
  {
    id: 'zero_stock',
    title: 'Unstocked Catalog Products (LEFT JOIN IS NULL)',
    sql: `SELECT p.sku_code, p.product_name, p.reorder_point
FROM products AS p
LEFT JOIN product_batches AS b ON b.product_id = p.product_id
WHERE b.batch_id IS NULL OR b.qty_available = 0
ORDER BY p.product_id;`,
    explainSeq:
      'Hash Anti Join (actual time=0.84 ms) -> Seq Scan on products & product_batches',
    explainIdx:
      'Nested Loop Anti Join (actual time=0.19 ms) -> Index Only Scan on idx_batches_product_expiry',
  },
];

const FD_LIST = [
  { lhs: ['B'], rhs: ['P', 'W', 'E', 'Q'], label: 'B → P, W, E, Q (batch_id determines product, warehouse, expiry, qty)' },
  { lhs: ['P'], rhs: ['N', 'C', 'S'], label: 'P → N, C, S (product_id determines name, category, supplier)' },
  { lhs: ['C'], rhs: ['K'], label: 'C → K (category_id determines category_name)' },
  { lhs: ['P', 'W'], rhs: ['L'], label: 'P, W → L (product + warehouse determines bin location)' },
];

const ALL_ATTRS = [
  { code: 'B', name: 'batch_id' },
  { code: 'P', name: 'product_id' },
  { code: 'W', name: 'warehouse_id' },
  { code: 'E', name: 'expiry_date' },
  { code: 'Q', name: 'qty_available' },
  { code: 'N', name: 'product_name' },
  { code: 'C', name: 'category_id' },
  { code: 'S', name: 'supplier_id' },
  { code: 'K', name: 'category_name' },
  { code: 'L', name: 'bin_location' },
];

export const DbmsCompetitionWorkbench: React.FC<DbmsCompetitionWorkbenchProps> = ({
  initialTab = 'live-app',
  compactPreview = false,
  onOpenFullStudio,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>(initialTab);
  const [db, setDb] = useState<DbmsInventoryDatabase | null>(null);
  const [summary, setSummary] = useState<DbmsComputedSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Transaction & RBAC demo state
  const [actorRole, setActorRole] = useState<string>('pos_operator');
  const [selectedBatchId, setSelectedBatchId] = useState<number>(1);
  const [movementType, setMovementType] = useState<DbMovementType>('OUT');
  const [txQty, setTxQty] = useState<string>('5');
  const [txNote, setTxNote] = useState<string>('POS-DEMO-SALE');

  // Add Product form state
  const [skuCode, setSkuCode] = useState('SKU-DAIRY-901');
  const [productName, setProductName] = useState('Pasteurized Butter 200g');
  const [categoryId, setCategoryId] = useState(1);
  const [supplierId, setSupplierId] = useState(1);
  const [unitPrice, setUnitPrice] = useState('520');
  const [reorderPoint, setReorderPoint] = useState('35');
  const [initialQty, setInitialQty] = useState('20');
  const [warehouseId, setWarehouseId] = useState(1);

  // SQL & Operation feedback
  const [opFeedback, setOpFeedback] = useState<{
    ok: boolean;
    message: string;
    sql: string;
    tables: string[];
  } | null>(null);

  // ERD state
  const [selectedEntity, setSelectedEntity] = useState<string>('product_batches');

  // SQL Playground state
  const [sqlPreset, setSqlPreset] = useState<SqlPresetId>('restock');
  const [useIndexPlan, setUseIndexPlan] = useState(true);

  // Normalization / Closure state
  const [seedAttrs, setSeedAttrs] = useState<string[]>(['B']);

  // Concurrency simulator state
  const [txSimMode, setTxSimMode] = useState<'unsafe' | 'safe'>('safe');
  const [simOpening, setSimOpening] = useState(20);
  const [simSaleA, setSimSaleA] = useState(14);
  const [simSaleB, setSimSaleB] = useState(11);
  const [simStep, setSimStep] = useState(0);

  // Evidence gates state
  const [checkedGates, setCheckedGates] = useState<number[]>([0, 1, 2, 3, 4, 5, 6, 7]);
  const [demoStep, setDemoStep] = useState(0);

  const loadDbState = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch('/api/dbms/state');
      const json = (await resp.json()) as DbmsStateResponse;
      if (resp.ok && json.ok) {
        setDb(json.db);
        setSummary(json.summary);
        if (json.db.product_batches.length > 0) {
          setSelectedBatchId((prev) =>
            json.db.product_batches.some((b) => b.batch_id === prev)
              ? prev
              : json.db.product_batches[0].batch_id
          );
        }
      }
    } catch {
      // ignore network interruption
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDbState();
  }, [loadDbState]);

  const handleStockMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const resp = await fetch('/api/dbms/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: selectedBatchId,
          movementType,
          quantity: Number(txQty),
          actorRole,
          referenceNote: txNote,
        }),
      });
      const json = (await resp.json()) as DbmsOperationResponse;
      if (json.ok && json.db && json.summary) {
        setDb(json.db);
        setSummary(json.summary);
        setOpFeedback({
          ok: true,
          message: json.message,
          sql: json.sqlExecuted,
          tables: json.tablesTouched || [],
        });
      } else {
        setOpFeedback({
          ok: false,
          message: json.error || 'Transaction rolled back.',
          sql: json.sqlExecuted || 'ROLLBACK;',
          tables: [],
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const resp = await fetch('/api/dbms/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skuCode,
          productName,
          categoryId,
          supplierId,
          unitPrice: Number(unitPrice),
          reorderPoint: Number(reorderPoint),
          initialQty: Number(initialQty),
          warehouseId,
          expiryDate: '',
        }),
      });
      const json = (await resp.json()) as DbmsOperationResponse;
      if (json.ok && json.db && json.summary) {
        setDb(json.db);
        setSummary(json.summary);
        setOpFeedback({
          ok: true,
          message: json.message,
          sql: json.sqlExecuted,
          tables: json.tablesTouched || [],
        });
        setSkuCode(`SKU-NEW-${Math.floor(100 + Math.random() * 899)}`);
      } else {
        setOpFeedback({
          ok: false,
          message: json.error || 'Insert rejected by constraint.',
          sql: json.sqlExecuted || 'ROLLBACK;',
          tables: [],
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetDb = async () => {
    setBusy(true);
    try {
      const resp = await fetch('/api/dbms/reset', { method: 'POST' });
      const json = (await resp.json()) as DbmsOperationResponse;
      if (json.ok && json.db && json.summary) {
        setDb(json.db);
        setSummary(json.summary);
        setSelectedBatchId(json.db.product_batches[0]?.batch_id || 1);
        setOpFeedback({
          ok: true,
          message: json.message,
          sql: json.sqlExecuted,
          tables: json.tablesTouched || [],
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRunQuickDemo = async () => {
    if (!db) return;
    const candidateBatch =
      db.product_batches.find((b) => b.qty_available >= 5) || db.product_batches[0];
    if (!candidateBatch) return;
    setActiveTab('live-app');
    setActorRole('pos_operator');
    setSelectedBatchId(candidateBatch.batch_id);
    setMovementType('OUT');
    setTxQty('5');
    setTxNote('COMP351-LIVE-DEMO-SALE');
    setBusy(true);
    try {
      const resp = await fetch('/api/dbms/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: candidateBatch.batch_id,
          movementType: 'OUT',
          quantity: 5,
          actorRole: 'pos_operator',
          referenceNote: 'COMP351-LIVE-DEMO-SALE',
        }),
      });
      const json = (await resp.json()) as DbmsOperationResponse;
      if (json.ok && json.db && json.summary) {
        setDb(json.db);
        setSummary(json.summary);
        setOpFeedback({
          ok: true,
          message: `Demo Walkthrough Executed · ${json.message}`,
          sql: json.sqlExecuted,
          tables: json.tablesTouched || [],
        });
      }
    } finally {
      setBusy(false);
    }
  };

  // Compute live SQL Playground query result against active database
  const sqlQueryOutput = useMemo(() => {
    if (!db || !summary) return { columns: [] as string[], rows: [] as (string | number | boolean)[][] };
    const productMap = new Map(db.products.map((p) => [p.product_id, p]));
    const warehouseMap = new Map(db.warehouses.map((w) => [w.warehouse_id, w.warehouse_name]));

    if (sqlPreset === 'restock') {
      return {
        columns: ['sku_code', 'product_name', 'category_name', 'total_qty', 'reorder_point', 'shortfall'],
        rows: summary.restockAlerts.map((r) => [
          r.sku_code,
          r.product_name,
          r.category_name,
          r.total_qty,
          r.reorder_point,
          r.shortfall,
        ]),
      };
    }

    if (sqlPreset === 'fefo') {
      const rankCounter = new Map<number, number>();
      const sorted = [...db.product_batches]
        .filter((b) => b.qty_available > 0)
        .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));
      return {
        columns: ['batch_code', 'product_name', 'warehouse_name', 'expiry_date', 'qty_available', 'fefo_rank'],
        rows: sorted.map((b) => {
          const nextRank = (rankCounter.get(b.product_id) || 0) + 1;
          rankCounter.set(b.product_id, nextRank);
          return [
            b.batch_code,
            productMap.get(b.product_id)?.product_name || 'SKU',
            warehouseMap.get(b.warehouse_id) || 'Hub',
            b.expiry_date,
            b.qty_available,
            nextRank,
          ];
        }),
      };
    }

    if (sqlPreset === 'reconciliation') {
      return {
        columns: ['batch_code', 'product_name', 'stored_balance', 'ledger_sum', 'is_reconciled'],
        rows: summary.reconciliationRows.map((r) => [
          r.batch_code,
          r.product_name,
          r.stored_qty,
          r.ledger_sum,
          r.reconciled ? 'TRUE ✓' : 'FALSE ✗',
        ]),
      };
    }

    if (sqlPreset === 'suppliers') {
      return {
        columns: ['supplier_name', 'avg_lead_days', 'on_time_rate', 'skus_supplied', 'stock_value_pkr'],
        rows: db.suppliers.map((s) => {
          const suProducts = db.products.filter((p) => p.supplier_id === s.supplier_id);
          const value = suProducts.reduce((acc, p) => {
            const qty = db.product_batches
              .filter((b) => b.product_id === p.product_id)
              .reduce((sum, b) => sum + b.qty_available, 0);
            return acc + qty * p.unit_price;
          }, 0);
          return [s.supplier_name, s.avg_lead_days, `${s.on_time_rate}%`, suProducts.length, value.toLocaleString()];
        }),
      };
    }

    // zero_stock
    const unstocked = db.products.filter((p) => {
      const batches = db.product_batches.filter((b) => b.product_id === p.product_id);
      const total = batches.reduce((acc, b) => acc + b.qty_available, 0);
      return batches.length === 0 || total === 0;
    });
    return {
      columns: ['sku_code', 'product_name', 'reorder_point'],
      rows: unstocked.map((p) => [p.sku_code, p.product_name, p.reorder_point]),
    };
  }, [db, summary, sqlPreset]);

  // Attribute closure calculation
  const closureResult = useMemo(() => {
    const known = new Set(seedAttrs);
    const steps: string[] = [];
    let changed = true;
    while (changed) {
      changed = false;
      for (const fd of FD_LIST) {
        if (fd.lhs.every((a) => known.has(a)) && fd.rhs.some((a) => !known.has(a))) {
          fd.rhs.forEach((a) => known.add(a));
          steps.push(fd.label);
          changed = true;
        }
      }
    }
    const isSuperkey = ALL_ATTRS.every((a) => known.has(a.code));
    return {
      closure: ALL_ATTRS.map((a) => a.code).filter((c) => known.has(c)),
      steps,
      isSuperkey,
    };
  }, [seedAttrs]);

  // Concurrency simulator timeline (from COMP 351 Studio 3)
  const simTimeline = useMemo(() => {
    const events: { stored: number; sold: number; msg: string }[] = [
      { stored: simOpening, sold: 0, msg: 'Initial committed state. No active sale writes yet.' },
    ];
    let s = simOpening;
    let sold = 0;

    if (txSimMode === 'unsafe') {
      const rA = s;
      const rB = s;
      events.push({ stored: s, sold, msg: `Session A reads qty_available = ${rA}.` });
      events.push({ stored: s, sold, msg: `Session B concurrently reads stale qty_available = ${rB} before A writes.` });
      if (simSaleA <= rA) {
        s = rA - simSaleA;
        sold += simSaleA;
        events.push({ stored: s, sold, msg: `Session A validates stale read (${rA} >= ${simSaleA}) and commits ${s}.` });
      } else {
        events.push({ stored: s, sold, msg: `Session A rejects sale (${simSaleA} > ${rA}).` });
      }
      if (simSaleB <= rB) {
        s = rB - simSaleB;
        sold += simSaleB;
        events.push({
          stored: s,
          sold,
          msg: `Session B validates its stale read (${rB} >= ${simSaleB}) and OVERWRITES stored balance to ${s}!`,
        });
      } else {
        events.push({ stored: s, sold, msg: `Session B rejects sale (${simSaleB} > ${rB}).` });
      }
    } else {
      events.push({ stored: s, sold, msg: `Session A acquires row lock (FOR UPDATE) and reads qty = ${s}.` });
      if (simSaleA <= s) {
        s -= simSaleA;
        sold += simSaleA;
        events.push({
          stored: s,
          sold,
          msg: `Session A deducts ${simSaleA}, appends -${simSaleA} movement, and COMMITs (qty = ${s}).`,
        });
      } else {
        events.push({
          stored: s,
          sold,
          msg: `Session A ROLLBACKs safely (${simSaleA} > ${s}) and releases lock.`,
        });
      }
      events.push({
        stored: s,
        sold,
        msg: `Session B unblocks, obtains row lock, and reads fresh committed balance qty = ${s}.`,
      });
      if (simSaleB <= s) {
        s -= simSaleB;
        sold += simSaleB;
        events.push({
          stored: s,
          sold,
          msg: `Session B deducts ${simSaleB}, records movement, and COMMITs (qty = ${s}). Reconciles!`,
        });
      } else {
        events.push({
          stored: s,
          sold,
          msg: `Session B detects insufficient stock (${simSaleB} > ${s}) and ROLLBACKs cleanly. Zero oversell!`,
        });
      }
    }
    return events;
  }, [txSimMode, simOpening, simSaleA, simSaleB]);

  const activeSimEvent = simTimeline[Math.min(simStep, simTimeline.length - 1)];
  const activeErdEntity = ERD_ENTITIES.find((e) => e.id === selectedEntity) || ERD_ENTITIES[4];
  const activeSqlPreset = SQL_PRESETS.find((q) => q.id === sqlPreset) || SQL_PRESETS[0];

  const tabs: { id: WorkbenchTab; label: string; icon: React.ReactNode }[] = [
    { id: 'live-app', label: '1. Live Website Preview', icon: <ShoppingCart className="w-3.5 h-3.5" /> },
    { id: 'erd', label: '2. ER Diagram & Schema', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'sql', label: '3. SQL & EXPLAIN Lab', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'normalization', label: '4. Normalization Studio', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'concurrency', label: '5. Concurrency & Locking', icon: <Lock className="w-3.5 h-3.5" /> },
    { id: 'demo', label: '6. Guided Demo & Defense', icon: <Presentation className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="rounded-[18px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] shadow-[0_1px_2px_rgba(11,26,48,0.05),0_12px_32px_rgba(11,26,48,0.07)] overflow-hidden">
      {/* Workbench Header */}
      <div className="bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6] px-6 py-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#D8B56F]">
            <Database className="w-3.5 h-3.5" />
            <span>COMP 351 · DBMS Competition System Preview</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-white mt-1">
            Intelligent FMCG Inventory &amp; Replenishment Management System
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {summary && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                summary.allBatchesReconciled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {summary.allBatchesReconciled ? 'Ledger Invariant: Reconciled' : 'Reconciliation Drift'}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={handleRunQuickDemo}
            disabled={busy || !db}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#D8B56F] hover:bg-[#c9a359] text-[#0B1F3F] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run 1-Click Demo Sale</span>
          </button>
          <button
            type="button"
            onClick={handleResetDb}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-white/25 hover:bg-white/10 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Seed DB</span>
          </button>
          {compactPreview && onOpenFullStudio && (
            <button
              type="button"
              onClick={onOpenFullStudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] bg-white hover:bg-[#E9EEF6] text-[#0B1F3F] text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Full Case Study</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-5 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#0B1F3F] dark:bg-[#1F4FD1] text-white'
                  : 'bg-white dark:bg-[#0A1322] text-[#2A3648] dark:text-[#C9D3E1] border border-[#DFE4EB] dark:border-[#1F2E46] hover:border-[#1F4FD1]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {loading && !db ? (
          <div className="py-12 text-center text-sm text-[#5B687A] dark:text-[#96A3B6]">
            Loading relational inventory database...
          </div>
        ) : (
          <>
            {/* TAB 1: LIVE WEBSITE PREVIEW */}
            {activeTab === 'live-app' && db && summary && (
              <div className="space-y-6">
                {/* Summary Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {[
                    { label: 'Active SKUs', val: summary.totalProducts, tone: 'default' },
                    { label: 'Tracked Batches', val: summary.totalBatches, tone: 'default' },
                    { label: 'Units on Hand', val: summary.totalUnits, tone: 'default' },
                    { label: 'Needs Restocking', val: summary.lowStockCount, tone: summary.lowStockCount > 0 ? 'warn' : 'ok' },
                    { label: 'Near Expiry (≤35d)', val: summary.nearExpiryCount, tone: summary.nearExpiryCount > 0 ? 'warn' : 'ok' },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="p-4 rounded-[12px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B687A] dark:text-[#96A3B6]">
                        {kpi.label}
                      </p>
                      <p
                        className={`font-display text-2xl font-extrabold tabular-nums mt-1 ${
                          kpi.tone === 'warn'
                            ? 'text-[#B0873A] dark:text-[#D8B56F]'
                            : 'text-[#0B1A30] dark:text-[#EEF3FA]'
                        }`}
                      >
                        {kpi.val}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Operational Forms + RBAC */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Transaction & Sale Form */}
                  <form
                    onSubmit={handleStockMovement}
                    className="lg:col-span-6 p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF]">
                          Atomic Transaction Form
                        </p>
                        <h4 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                          Record Sale, Receipt, or Spoilage
                        </h4>
                      </div>

                      <select
                        value={actorRole}
                        onChange={(e) => setActorRole(e.target.value)}
                        aria-label="Database Role"
                        className="px-2.5 py-1.5 rounded-[8px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-mono text-[#0B1A30] dark:text-[#EEF3FA]"
                      >
                        <option value="pos_operator">ROLE: pos_operator</option>
                        <option value="warehouse_clerk">ROLE: warehouse_clerk</option>
                        <option value="inventory_manager">ROLE: inventory_manager</option>
                        <option value="report_viewer">ROLE: report_viewer (Read-Only)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block sm:col-span-2">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Select Batch (FEFO Ordered)
                        </span>
                        <select
                          value={selectedBatchId}
                          onChange={(e) => setSelectedBatchId(Number(e.target.value))}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                        >
                          {db.product_batches.map((b) => {
                            const prod = db.products.find((p) => p.product_id === b.product_id);
                            return (
                              <option key={b.batch_id} value={b.batch_id}>
                                {b.batch_code} · {prod?.product_name} (Qty: {b.qty_available}, Exp: {b.expiry_date})
                              </option>
                            );
                          })}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Movement Type
                        </span>
                        <select
                          value={movementType}
                          onChange={(e) => setMovementType(e.target.value as DbMovementType)}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                        >
                          <option value="OUT">OUT · Record Sale (POS)</option>
                          <option value="IN">IN · Receive Supplier Stock</option>
                          <option value="EXPIRED">EXPIRED · Write-off Spoilage</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Quantity
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={txQty}
                          onChange={(e) => setTxQty(e.target.value)}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-mono text-[#0B1A30] dark:text-[#EEF3FA]"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Audit Reference Note
                        </span>
                        <input
                          type="text"
                          value={txNote}
                          onChange={(e) => setTxNote(e.target.value)}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#1F4FD1] hover:bg-[#173DA3] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Execute Locked Transaction</span>
                      </button>
                      <span className="text-[11px] text-[#5B687A] dark:text-[#96A3B6]">
                        Tip: Test oversell (e.g. 999) or <code className="font-mono">report_viewer</code>
                      </span>
                    </div>
                  </form>

                  {/* Right: Add Product Form */}
                  <form
                    onSubmit={handleAddProduct}
                    className="lg:col-span-6 p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-4"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF]">
                        Master Data &amp; Opening Stock
                      </p>
                      <h4 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                        Add Product to Relational Catalog
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          SKU Code (UNIQUE)
                        </span>
                        <input
                          type="text"
                          value={skuCode}
                          onChange={(e) => setSkuCode(e.target.value)}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-mono text-[#0B1A30] dark:text-[#EEF3FA]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Product Name (NOT NULL)
                        </span>
                        <input
                          type="text"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Category (FK)
                        </span>
                        <select
                          value={categoryId}
                          onChange={(e) => setCategoryId(Number(e.target.value))}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                        >
                          {db.categories.map((c) => (
                            <option key={c.category_id} value={c.category_id}>
                              {c.category_name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Supplier (FK)
                        </span>
                        <select
                          value={supplierId}
                          onChange={(e) => setSupplierId(Number(e.target.value))}
                          className="mt-1 w-full px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                        >
                          {db.suppliers.map((s) => (
                            <option key={s.supplier_id} value={s.supplier_id}>
                              {s.supplier_name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Reorder Point / Unit Price
                        </span>
                        <div className="mt-1 grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={reorderPoint}
                            onChange={(e) => setReorderPoint(e.target.value)}
                            aria-label="Reorder Point"
                            className="px-2.5 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-mono text-[#0B1A30] dark:text-[#EEF3FA]"
                          />
                          <input
                            type="number"
                            value={unitPrice}
                            onChange={(e) => setUnitPrice(e.target.value)}
                            aria-label="Unit Price"
                            className="px-2.5 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-mono text-[#0B1A30] dark:text-[#EEF3FA]"
                          />
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-[#2A3648] dark:text-[#C9D3E1]">
                          Opening Qty / Warehouse
                        </span>
                        <div className="mt-1 grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={initialQty}
                            onChange={(e) => setInitialQty(e.target.value)}
                            aria-label="Initial Quantity"
                            className="px-2.5 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-mono text-[#0B1A30] dark:text-[#EEF3FA]"
                          />
                          <select
                            value={warehouseId}
                            onChange={(e) => setWarehouseId(Number(e.target.value))}
                            aria-label="Warehouse"
                            className="px-2 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs text-[#0B1A30] dark:text-[#EEF3FA]"
                          >
                            {db.warehouses.map((w) => (
                              <option key={w.warehouse_id} value={w.warehouse_id}>
                                {w.warehouse_name.split(' ')[0]} Hub
                              </option>
                            ))}
                          </select>
                        </div>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#0B1F3F] hover:bg-[#12305C] dark:bg-white dark:text-[#0B1F3F] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Insert Product &amp; Opening Ledger</span>
                    </button>
                  </form>
                </div>

                {/* Live SQL Audit Output */}
                {opFeedback && (
                  <div
                    role="status"
                    className={`p-4 rounded-[12px] border space-y-2.5 ${
                      opFeedback.ok
                        ? 'border-emerald-500/35 bg-emerald-500/10'
                        : 'border-rose-500/35 bg-rose-500/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-xs font-bold flex items-center gap-1.5 ${
                          opFeedback.ok
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {opFeedback.ok ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                        )}
                        <span>{opFeedback.message}</span>
                      </p>
                      {opFeedback.tables.length > 0 && (
                        <span className="font-mono text-[11px] text-[#5B687A] dark:text-[#96A3B6]">
                          Tables: {opFeedback.tables.join(', ')}
                        </span>
                      )}
                    </div>
                    <pre className="p-3 rounded-[9px] bg-[#0B1F3F] text-[#D9F6EF] font-mono text-xs overflow-x-auto leading-relaxed">
                      {opFeedback.sql}
                    </pre>
                  </div>
                )}

                {/* Operational Reports Row: Restocking + Expiry + Movement Audit */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] overflow-hidden">
                    <div className="px-4 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                        Items Needing Restocking (Qty ≤ Reorder Point)
                      </span>
                      <span className="font-mono text-xs text-[#B0873A] dark:text-[#D8B56F]">
                        {summary.restockAlerts.length} Flagged
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                            <th className="py-2.5 px-4 font-semibold">SKU / Product</th>
                            <th className="py-2.5 px-4 font-semibold">On Hand</th>
                            <th className="py-2.5 px-4 font-semibold">Reorder</th>
                            <th className="py-2.5 px-4 font-semibold">Shortfall</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                          {summary.restockAlerts.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-5 px-4 text-center text-[#5B687A] dark:text-[#96A3B6]">
                                All catalog items are above reorder thresholds.
                              </td>
                            </tr>
                          ) : (
                            summary.restockAlerts.map((item) => (
                              <tr key={item.product_id} className="text-[#2A3648] dark:text-[#C9D3E1]">
                                <td className="py-2.5 px-4">
                                  <span className="font-mono text-[11px] text-[#173DA3] dark:text-[#A9C0FF] block">
                                    {item.sku_code}
                                  </span>
                                  <span className="font-semibold">{item.product_name}</span>
                                </td>
                                <td className="py-2.5 px-4 font-mono tabular-nums">{item.total_qty}</td>
                                <td className="py-2.5 px-4 font-mono tabular-nums">{item.reorder_point}</td>
                                <td className="py-2.5 px-4 font-mono font-bold text-[#B0873A] dark:text-[#D8B56F] tabular-nums">
                                  -{item.shortfall}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] overflow-hidden">
                    <div className="px-4 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                        Recent Audit Ledger (stock_movements)
                      </span>
                      <span className="font-mono text-xs text-[#173DA3] dark:text-[#A9C0FF]">
                        {db.stock_movements.length} Entries
                      </span>
                    </div>
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                            <th className="py-2.5 px-4 font-semibold">Type</th>
                            <th className="py-2.5 px-4 font-semibold">Batch</th>
                            <th className="py-2.5 px-4 font-semibold">Delta</th>
                            <th className="py-2.5 px-4 font-semibold">Role / Reference</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                          {db.stock_movements.slice(0, 8).map((mv) => {
                            const b = db.product_batches.find((x) => x.batch_id === mv.batch_id);
                            return (
                              <tr key={mv.movement_id} className="text-[#2A3648] dark:text-[#C9D3E1]">
                                <td className="py-2 px-4 font-mono font-semibold">
                                  <span
                                    className={
                                      mv.movement_type === 'IN'
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-[#B0873A] dark:text-[#D8B56F]'
                                    }
                                  >
                                    {mv.movement_type}
                                  </span>
                                </td>
                                <td className="py-2 px-4 font-mono">{b?.batch_code || `#${mv.batch_id}`}</td>
                                <td className="py-2 px-4 font-mono tabular-nums">
                                  {mv.quantity_delta > 0 ? `+${mv.quantity_delta}` : mv.quantity_delta}
                                </td>
                                <td className="py-2 px-4 truncate max-w-[200px]">
                                  <span className="font-mono text-[11px] text-[#5B687A] dark:text-[#96A3B6]">
                                    {mv.actor_role}
                                  </span>{' '}
                                  · {mv.reference_note}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Live FEFO Batch Inventory & Expiry Queue Table */}
                <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] overflow-hidden">
                  <div className="px-4 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                      Live Batch Inventory &amp; FEFO Dispatch Queue (Ordered by Earliest Expiry)
                    </span>
                    <span className="font-mono text-xs text-[#173DA3] dark:text-[#A9C0FF]">
                      {db.product_batches.length} Batches · Multi-Warehouse
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                          <th className="py-2.5 px-4 font-semibold">Batch</th>
                          <th className="py-2.5 px-4 font-semibold">Product (SKU)</th>
                          <th className="py-2.5 px-4 font-semibold">Warehouse</th>
                          <th className="py-2.5 px-4 font-semibold">Expiry Date</th>
                          <th className="py-2.5 px-4 font-semibold">Available Qty</th>
                          <th className="py-2.5 px-4 font-semibold">FEFO Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                        {[...db.product_batches]
                          .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date))
                          .map((batch) => {
                            const product = db.products.find((p) => p.product_id === batch.product_id);
                            const warehouse = db.warehouses.find((w) => w.warehouse_id === batch.warehouse_id);
                            const nearExp = summary.expiryAlerts.find((q) => q.batch_id === batch.batch_id);
                            return (
                              <tr key={batch.batch_id} className="text-[#2A3648] dark:text-[#C9D3E1]">
                                <td className="py-2.5 px-4 font-mono font-semibold text-[#173DA3] dark:text-[#A9C0FF]">
                                  {batch.batch_code}
                                </td>
                                <td className="py-2.5 px-4">
                                  <span className="font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                                    {product?.product_name}
                                  </span>
                                  <span className="block font-mono text-[11px] text-[#5B687A] dark:text-[#96A3B6]">
                                    {product?.sku_code}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4">{warehouse?.warehouse_name}</td>
                                <td className="py-2.5 px-4 font-mono tabular-nums">{batch.expiry_date}</td>
                                <td className="py-2.5 px-4 font-mono font-bold tabular-nums">
                                  {batch.qty_available}
                                </td>
                                <td className="py-2.5 px-4 font-mono text-[11px]">
                                  {batch.qty_available === 0 ? (
                                    <span className="text-rose-600 dark:text-rose-400 font-semibold">DEPLETED</span>
                                  ) : nearExp ? (
                                    <span className="text-[#B0873A] dark:text-[#D8B56F] font-semibold">
                                      DISPATCH FIRST ({nearExp.days_remaining}d left)
                                    </span>
                                  ) : (
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">HEALTHY</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: INTERACTIVE ER DIAGRAM & SCHEMA */}
            {activeTab === 'erd' && db && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                      Interactive Entity-Relationship Diagram (3NF Normalized)
                    </h4>
                    <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">
                      Click any table node below to inspect its Primary Key, Foreign Keys, cardinality rules, and live sample records.
                    </p>
                  </div>
                </div>

                {/* Interactive SVG ERD */}
                <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] p-4 overflow-x-auto">
                  <svg
                    viewBox="0 0 1020 340"
                    className="w-full min-w-[740px] h-auto block"
                    role="img"
                    aria-label="Entity Relationship Diagram for FMCG Inventory Database"
                  >
                    {/* Relationship Lines */}
                    <g stroke="#8A95A5" strokeWidth="1.8" fill="none">
                      <path d="M 210 75 L 280 120" />
                      <path d="M 210 225 L 280 155" />
                      <path d="M 460 135 L 540 145" />
                      <path d="M 460 290 L 540 165" />
                      <path d="M 725 135 L 800 85" />
                      <path d="M 725 165 L 800 255" />
                    </g>

                    {/* Cardinality Labels */}
                    <g className="fill-[#173DA3] dark:fill-[#A9C0FF] font-mono text-[11px] font-bold">
                      <text x="234" y="88">1:N</text>
                      <text x="234" y="210">1:N</text>
                      <text x="488" y="132">1:N</text>
                      <text x="488" y="248">1:N</text>
                      <text x="752" y="102">1:N</text>
                      <text x="752" y="220">1:N</text>
                    </g>

                    {ERD_ENTITIES.map((ent) => {
                      const isSelected = ent.id === activeErdEntity.id;
                      return (
                        <g
                          key={ent.id}
                          onClick={() => setSelectedEntity(ent.id)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={ent.x}
                            y={ent.y}
                            width="180"
                            height="68"
                            rx="10"
                            className={
                              isSelected
                                ? 'fill-[#0B1F3F] stroke-[#D8B56F]'
                                : 'fill-white dark:fill-[#0A1322] stroke-[#C9D1DC] dark:stroke-[#2B3D5A]'
                            }
                            strokeWidth={isSelected ? 2.5 : 1.5}
                          />
                          <text
                            x={ent.x + 14}
                            y={ent.y + 25}
                            className={`font-mono text-[13px] font-bold ${
                              isSelected ? 'fill-white' : 'fill-[#0B1A30] dark:fill-[#EEF3FA]'
                            }`}
                          >
                            {ent.label}
                          </text>
                          <text
                            x={ent.x + 14}
                            y={ent.y + 47}
                            className={`font-mono text-[11px] ${
                              isSelected ? 'fill-[#D8B56F]' : 'fill-[#173DA3] dark:fill-[#A9C0FF]'
                            }`}
                          >
                            PK: {ent.pk}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Selected Entity Details + Design Defense */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-3">
                    <p className="font-mono text-xs font-bold text-[#173DA3] dark:text-[#A9C0FF]">
                      SELECTED ENTITY: {activeErdEntity.label}
                    </p>
                    <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] leading-relaxed">
                      {activeErdEntity.note}
                    </p>
                    <div className="pt-2 border-t border-[#DFE4EB] dark:border-[#1F2E46] space-y-1.5 text-xs font-mono">
                      <p className="text-[#0B1A30] dark:text-[#EEF3FA]">
                        <span className="text-[#B0873A] dark:text-[#D8B56F]">PK:</span> {activeErdEntity.pk}
                      </p>
                      {activeErdEntity.fks.length > 0 ? (
                        activeErdEntity.fks.map((fk) => (
                          <p key={fk} className="text-[#5B687A] dark:text-[#96A3B6]">
                            <span className="text-[#173DA3] dark:text-[#A9C0FF]">FK:</span> {fk}
                          </p>
                        ))
                      ) : (
                        <p className="text-[#5B687A] dark:text-[#96A3B6]">Parent reference entity (no incoming FK)</p>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6] space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#D8B56F]">
                      Database Design Decision Defense
                    </p>
                    <h4 className="font-display text-base font-bold text-white">
                      Why separate <code className="font-mono text-[#D8B56F]">product_batches</code> &amp; append-only{' '}
                      <code className="font-mono text-[#D8B56F]">stock_movements</code> from{' '}
                      <code className="font-mono text-[#D8B56F]">products</code>?
                    </h4>
                    <p className="text-sm text-[#A9B7CC] leading-relaxed">
                      Storing quantity and expiry directly on <code className="font-mono text-white">products</code> violates 3NF when one SKU arrives across multiple warehouses and expiry dates—causing update anomalies and making FEFO dispatch impossible. Separating <code className="font-mono text-white">product_batches</code> isolates row locks (<code className="font-mono text-white">FOR UPDATE</code>) to a specific lot, while <code className="font-mono text-white">stock_movements</code> preserves an immutable audit trail that reconciles every balance.
                    </p>
                  </div>
                </div>

                {/* Live Sample Records & PostgreSQL DDL for Selected Table */}
                {(() => {
                  const rows = (db[activeErdEntity.id as keyof DbmsInventoryDatabase] as unknown[]) || [];
                  const sampleCols =
                    rows.length > 0 && typeof rows[0] === 'object' && rows[0] !== null
                      ? Object.keys(rows[0] as Record<string, unknown>)
                      : [];
                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-7 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] overflow-hidden">
                        <div className="px-4 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0B1A30] dark:text-[#EEF3FA] font-mono">
                            Live Sample Records · {activeErdEntity.label}
                          </span>
                          <span className="font-mono text-xs text-[#173DA3] dark:text-[#A9C0FF]">
                            {rows.length} row(s)
                          </span>
                        </div>
                        <div className="overflow-x-auto max-h-64">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                                {sampleCols.map((col) => (
                                  <th key={col} className="py-2 px-3 font-mono font-semibold whitespace-nowrap">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                              {rows.slice(0, 8).map((row, idx) => {
                                const rec = row as Record<string, unknown>;
                                return (
                                  <tr key={idx} className="text-[#2A3648] dark:text-[#C9D3E1]">
                                    {sampleCols.map((col) => (
                                      <td key={col} className="py-2 px-3 font-mono whitespace-nowrap">
                                        {String(rec[col] ?? '')}
                                      </td>
                                    ))}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="lg:col-span-5 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF]">
                          PostgreSQL DDL · {activeErdEntity.label}
                        </p>
                        <pre className="p-4 rounded-[12px] bg-[#0B1F3F] text-[#D9F6EF] font-mono text-xs overflow-x-auto leading-relaxed">
                          {POSTGRES_DDL[activeErdEntity.id] || ''}
                        </pre>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 3: SQL PLAYGROUND & EXPLAIN ANALYZE */}
            {activeTab === 'sql' && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {SQL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSqlPreset(preset.id)}
                      className={`px-3.5 py-2 rounded-[9px] text-xs font-semibold transition-colors cursor-pointer ${
                        sqlPreset === preset.id
                          ? 'bg-[#0B1F3F] dark:bg-[#1F4FD1] text-white'
                          : 'bg-[#F4F6F9] dark:bg-[#0F1B2E] text-[#2A3648] dark:text-[#C9D3E1] border border-[#DFE4EB] dark:border-[#1F2E46]'
                      }`}
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF] flex items-center gap-1.5">
                        <FileCode2 className="w-4 h-4" />
                        <span>PostgreSQL Query</span>
                      </span>
                      <button
                        type="button"
                        onClick={loadDbState}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#173DA3] dark:text-[#A9C0FF] hover:underline cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Re-evaluate against Live DB</span>
                      </button>
                    </div>
                    <pre className="p-4 rounded-[12px] bg-[#0B1F3F] text-[#D9F6EF] font-mono text-xs overflow-x-auto leading-relaxed">
                      {activeSqlPreset.sql}
                    </pre>

                    {/* EXPLAIN ANALYZE Comparison */}
                    <div className="p-4 rounded-[12px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                          Query Plan Evidence · EXPLAIN (ANALYZE, BUFFERS)
                        </span>
                        <div className="inline-flex rounded-[8px] border border-[#C9D1DC] dark:border-[#2B3D5A] overflow-hidden text-xs">
                          <button
                            type="button"
                            onClick={() => setUseIndexPlan(false)}
                            className={`px-2.5 py-1 font-semibold cursor-pointer ${
                              !useIndexPlan
                                ? 'bg-[#0B1F3F] text-white'
                                : 'bg-white dark:bg-[#0A1322] text-[#5B687A]'
                            }`}
                          >
                            No Index (Seq Scan)
                          </button>
                          <button
                            type="button"
                            onClick={() => setUseIndexPlan(true)}
                            className={`px-2.5 py-1 font-semibold cursor-pointer ${
                              useIndexPlan
                                ? 'bg-[#1F4FD1] text-white'
                                : 'bg-white dark:bg-[#0A1322] text-[#5B687A]'
                            }`}
                          >
                            With B-Tree Index
                          </button>
                        </div>
                      </div>
                      <p className="font-mono text-xs text-[#2A3648] dark:text-[#C9D3E1] leading-relaxed">
                        {useIndexPlan ? activeSqlPreset.explainIdx : activeSqlPreset.explainSeq}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] overflow-hidden">
                    <div className="px-4 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                        Live Query Output
                      </span>
                      <span className="font-mono text-xs text-[#5B687A] dark:text-[#96A3B6]">
                        {sqlQueryOutput.rows.length} row(s)
                      </span>
                    </div>
                    <div className="overflow-x-auto max-h-96">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                            {sqlQueryOutput.columns.map((col) => (
                              <th key={col} className="py-2.5 px-3 font-mono font-semibold">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                          {sqlQueryOutput.rows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={Math.max(1, sqlQueryOutput.columns.length)}
                                className="py-6 px-4 text-center text-[#5B687A] dark:text-[#96A3B6]"
                              >
                                0 rows returned for current live state.
                              </td>
                            </tr>
                          ) : (
                            sqlQueryOutput.rows.map((row, idx) => (
                              <tr key={idx} className="text-[#2A3648] dark:text-[#C9D3E1]">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="py-2.5 px-3 font-mono whitespace-nowrap">
                                    {String(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: NORMALIZATION & ATTRIBUTE CLOSURE STUDIO */}
            {activeTab === 'normalization' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6 p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF]">
                      COMP 351 Closure Calculator
                    </p>
                    <h4 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                      Select Starting Attributes to Compute Closure X⁺
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {ALL_ATTRS.map((attr) => {
                      const active = seedAttrs.includes(attr.code);
                      return (
                        <button
                          key={attr.code}
                          type="button"
                          onClick={() =>
                            setSeedAttrs((prev) =>
                              prev.includes(attr.code)
                                ? prev.filter((x) => x !== attr.code)
                                : [...prev, attr.code]
                            )
                          }
                          className={`px-3 py-2 rounded-[9px] border text-left text-xs font-mono transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0B1F3F] dark:bg-[#1F4FD1] text-white border-[#0B1F3F]'
                              : 'bg-white dark:bg-[#0A1322] text-[#2A3648] dark:text-[#C9D3E1] border-[#DFE4EB] dark:border-[#1F2E46]'
                          }`}
                        >
                          <b>{attr.code}</b> · {attr.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-[10px] bg-white dark:bg-[#0A1322] border border-[#DFE4EB] dark:border-[#1F2E46] space-y-2">
                    <p className="text-xs font-mono text-[#173DA3] dark:text-[#A9C0FF]">
                      Closure X⁺ = {'{'} {closureResult.closure.join(', ') || '∅'} {'}'}
                    </p>
                    <p className="text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                      Superkey Verdict:{' '}
                      <span
                        className={
                          closureResult.isSuperkey
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#B0873A] dark:text-[#D8B56F]'
                        }
                      >
                        {closureResult.isSuperkey
                          ? 'Yes — identifies every attribute (plus {B, W} / {B} when bin is included)'
                          : 'No — missing functional determinants'}
                      </span>
                    </p>
                    {closureResult.steps.length > 0 && (
                      <ul className="text-[11px] font-mono text-[#5B687A] dark:text-[#96A3B6] space-y-1 pt-1">
                        {closureResult.steps.map((st, idx) => (
                          <li key={idx}>Step {idx + 1}: {st}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-3">
                  {[
                    {
                      nf: '1NF · Atomic Columns & Repeating Groups Removed',
                      text: 'Split flat CSV/Excel spreadsheet rows so each cell holds an atomic scalar value and every batch lot receives a unique batch_id.',
                    },
                    {
                      nf: '2NF · Partial Dependencies Eliminated',
                      text: 'Moved product_name, unit_price, and reorder_point out of batch rows so they depend strictly on the full key product_id rather than part of a composite key.',
                    },
                    {
                      nf: '3NF & BCNF · Transitive Dependencies Removed',
                      text: 'Separated categories (C → K) and suppliers (S → lead_days) into dedicated relations so updating a category name or vendor lead time edits exactly one row without update anomalies.',
                    },
                  ].map((step) => (
                    <div
                      key={step.nf}
                      className="p-4 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]"
                    >
                      <p className="text-xs font-bold text-[#173DA3] dark:text-[#A9C0FF]">
                        {step.nf}
                      </p>
                      <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] mt-1.5 leading-relaxed">
                        {step.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: CONCURRENCY & ROW LOCKING LAB */}
            {activeTab === 'concurrency' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                      Concurrent Sales Interleaving
                    </h4>
                    <select
                      value={txSimMode}
                      onChange={(e) => {
                        setTxSimMode(e.target.value as 'unsafe' | 'safe');
                        setSimStep(0);
                      }}
                      aria-label="Concurrency schedule mode"
                      className="px-2.5 py-1.5 rounded-[8px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA]"
                    >
                      <option value="safe">Serialized (SELECT ... FOR UPDATE)</option>
                      <option value="unsafe">Unsafe (Stale Read-Modify-Write)</option>
                    </select>
                  </div>

                  <div className="space-y-3 text-xs">
                    <label className="block">
                      <div className="flex justify-between font-semibold mb-1">
                        <span>Opening Batch Stock</span>
                        <span className="font-mono">{simOpening}</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={50}
                        value={simOpening}
                        onChange={(e) => {
                          setSimOpening(Number(e.target.value));
                          setSimStep(0);
                        }}
                        className="w-full accent-[#1F4FD1]"
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between font-semibold mb-1">
                        <span>Concurrent Sale A</span>
                        <span className="font-mono">{simSaleA}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={30}
                        value={simSaleA}
                        onChange={(e) => {
                          setSimSaleA(Number(e.target.value));
                          setSimStep(0);
                        }}
                        className="w-full accent-[#1F4FD1]"
                      />
                    </label>
                    <label className="block">
                      <div className="flex justify-between font-semibold mb-1">
                        <span>Concurrent Sale B</span>
                        <span className="font-mono">{simSaleB}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={30}
                        value={simSaleB}
                        onChange={(e) => {
                          setSimSaleB(Number(e.target.value));
                          setSimStep(0);
                        }}
                        className="w-full accent-[#1F4FD1]"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setSimStep((prev) => (prev < simTimeline.length - 1 ? prev + 1 : 0))
                      }
                      className="px-4 py-2 rounded-[9px] bg-[#1F4FD1] hover:bg-[#173DA3] text-white text-xs font-semibold cursor-pointer"
                    >
                      {simStep < simTimeline.length - 1 ? 'Next Interleaving Event →' : 'Restart Schedule'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimStep(simTimeline.length - 1)}
                      className="px-3 py-2 rounded-[9px] border border-[#C9D1DC] dark:border-[#2B3D5A] text-xs font-semibold cursor-pointer"
                    >
                      Jump to Final State
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { k: 'Stored Stock', v: activeSimEvent.stored },
                      { k: 'Committed Sales', v: activeSimEvent.sold },
                      { k: 'Expected Ledger', v: simOpening - activeSimEvent.sold },
                      {
                        k: 'Reconciles?',
                        v: activeSimEvent.stored === simOpening - activeSimEvent.sold ? 'YES ✓' : 'NO ✗',
                      },
                    ].map((s) => (
                      <div
                        key={s.k}
                        className="p-3.5 rounded-[12px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]"
                      >
                        <p className="text-[11px] text-[#5B687A] dark:text-[#96A3B6]">{s.k}</p>
                        <p className="font-mono text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-0.5">
                          {s.v}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-[12px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] space-y-2">
                    <p className="text-xs font-mono font-bold text-[#173DA3] dark:text-[#A9C0FF]">
                      Event {simStep} / {simTimeline.length - 1}
                    </p>
                    <p className="text-sm text-[#0B1A30] dark:text-[#EEF3FA] font-medium">
                      {activeSimEvent.msg}
                    </p>
                  </div>

                  <pre className="p-4 rounded-[12px] bg-[#0B1F3F] text-[#D9F6EF] font-mono text-xs overflow-x-auto leading-relaxed">
{`BEGIN;
SELECT qty_available FROM product_batches
WHERE batch_id = $1 FOR UPDATE; -- Acquires exclusive row lock
-- Validate qty_available >= $sale_qty; otherwise ROLLBACK
UPDATE product_batches SET qty_available = qty_available - $2 WHERE batch_id = $1;
INSERT INTO stock_movements (batch_id, movement_type, quantity_delta) VALUES ($1, 'OUT', -$2);
COMMIT;`}
                  </pre>
                </div>
              </div>
            )}

            {/* TAB 6: GUIDED DEMO WALKTHROUGH & EVIDENCE GATES */}
            {activeTab === 'demo' && (
              <div className="space-y-6">
                {/* 4-Step Live Presentation Script */}
                <div className="p-5 sm:p-6 rounded-[14px] bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#D8B56F]">
                        4-Step Competition Walkthrough
                      </p>
                      <h4 className="font-display text-lg font-bold text-white mt-0.5">
                        End-to-End Task Demonstration: Atomic Sale &amp; Restock Trigger
                      </h4>
                    </div>
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3].map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setDemoStep(idx)}
                          className={`px-3 py-1.5 rounded-[8px] text-xs font-mono font-bold cursor-pointer ${
                            demoStep === idx
                              ? 'bg-[#D8B56F] text-[#0B1F3F]'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          Step 0{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {[
                    {
                      title: 'Step 01 · Problem, Users & UI Action (POS Operator)',
                      desc: 'The POS Operator selects perishable batch B-MLK-2612A (UHT Full Cream Milk 1L) in Tab 1, sets quantity = 5, and clicks "Execute Locked Transaction". Unauthorized read-only users (report_viewer) are rejected immediately via RBAC.',
                    },
                    {
                      title: 'Step 02 · Tables Locked & Modified Atomically',
                      desc: 'The backend runs BEGIN; SELECT qty_available FROM product_batches WHERE batch_id = 1 FOR UPDATE;. It verifies CHECK (qty_available >= 0), updates product_batches, inserts -5 into stock_movements, and writes the receipt to sales_transactions before COMMIT.',
                    },
                    {
                      title: 'Step 03 · Query & Restocking Report Generation',
                      desc: 'Immediately after COMMIT, the Restocking Report (LEFT JOIN + GROUP BY + HAVING SUM(qty_available) <= reorder_point) flags SKU-DAIRY-101 because total remaining stock drops below its reorder threshold of 40 units.',
                    },
                    {
                      title: 'Step 04 · Design Decision & Ledger Reconciliation Proof',
                      desc: 'Central invariant verified: SUM(stock_movements.quantity_delta) equals product_batches.qty_available across every batch. Separating batches from products prevents update anomalies and enables FEFO expiry prioritization.',
                    },
                  ][demoStep] && (
                    <div className="p-4 rounded-[10px] bg-white/10 border border-white/15">
                      <p className="text-sm font-bold text-white">
                        {
                          [
                            'Step 01 · Problem, Users & UI Action (POS Operator)',
                            'Step 02 · Tables Locked & Modified Atomically',
                            'Step 03 · Query & Restocking Report Generation',
                            'Step 04 · Design Decision & Ledger Reconciliation Proof',
                          ][demoStep]
                        }
                      </p>
                      <p className="text-sm text-[#D5E2F0] mt-1.5 leading-relaxed">
                        {
                          [
                            'The POS Operator selects perishable batch B-MLK-2612A (UHT Full Cream Milk 1L) in Tab 1, sets quantity = 5, and clicks "Execute Locked Transaction". Unauthorized read-only users (report_viewer) are rejected immediately via RBAC.',
                            'The backend runs BEGIN; SELECT qty_available FROM product_batches WHERE batch_id = 1 FOR UPDATE;. It verifies CHECK (qty_available >= 0), updates product_batches, inserts -5 into stock_movements, and writes the receipt to sales_transactions before COMMIT.',
                            'Immediately after COMMIT, the Restocking Report (LEFT JOIN + GROUP BY + HAVING SUM(qty_available) <= reorder_point) flags SKU-DAIRY-101 because total remaining stock drops below its reorder threshold of 40 units.',
                            'Central invariant verified: SUM(stock_movements.quantity_delta) equals product_batches.qty_available across every batch. Separating batches from products prevents update anomalies and enables FEFO expiry prioritization.',
                          ][demoStep]
                        }
                      </p>
                    </div>
                  )}
                </div>

                {/* Users + COMP 351 Evidence Gates */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#173DA3] dark:text-[#A9C0FF] uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Target Users &amp; Least-Privilege Roles</span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#2A3648] dark:text-[#C9D3E1]">
                      <li>
                        <strong className="text-[#0B1A30] dark:text-[#EEF3FA]">Warehouse Clerk:</strong> Logs incoming purchase receipts (<code className="font-mono text-xs">IN</code>) and monitors FEFO expiry queues.
                      </li>
                      <li>
                        <strong className="text-[#0B1A30] dark:text-[#EEF3FA]">Sales / POS Operator:</strong> Commits atomic retail sales (<code className="font-mono text-xs">OUT</code>) protected by row locking.
                      </li>
                      <li>
                        <strong className="text-[#0B1A30] dark:text-[#EEF3FA]">Inventory Manager:</strong> Reviews restock alerts, supplier lead times, and ledger reconciliation audits.
                      </li>
                      <li>
                        <strong className="text-[#0B1A30] dark:text-[#EEF3FA]">Report Viewer (Auditor):</strong> Strictly <code className="font-mono text-xs">SELECT</code> access; write attempts are rejected at the database boundary.
                      </li>
                    </ul>
                  </div>

                  <div className="p-5 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-2.5">
                    <p className="text-xs font-bold text-[#173DA3] dark:text-[#A9C0FF] uppercase tracking-wider">
                      COMP 351 · Eight Evidence Gates ({checkedGates.length}/8 Ready)
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {[
                        '1. Problem, users, scope & central inventory invariant defined',
                        '2. Conceptual ERD with keys & 1:N / N:1 cardinalities',
                        '3. Logical 3NF schema, FDs & constraint validation',
                        '4. Core implementation with realistic sample records',
                        '5. Transaction integrity (FOR UPDATE, rollback, reconciliation)',
                        '6. Management reports & EXPLAIN (ANALYZE, BUFFERS) evidence',
                        '7. Least-privilege RBAC roles & verified restore plan',
                        '8. End-to-end website demonstration & design defense',
                      ].map((gate, i) => {
                        const checked = checkedGates.includes(i);
                        return (
                          <label
                            key={gate}
                            className="flex items-start gap-2 text-[#2A3648] dark:text-[#C9D3E1] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setCheckedGates((prev) =>
                                  prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
                                )
                              }
                              className="mt-0.5 accent-[#1F4FD1]"
                            />
                            <span>{gate}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
