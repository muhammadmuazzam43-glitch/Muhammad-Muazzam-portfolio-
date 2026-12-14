import React, { useState } from 'react';
import { DatabaseTableSpec } from '../../types/portfolio';
import { Database, KeyRound, Link2, Layers } from 'lucide-react';

interface FmcgSchemaAndPreviewProps {
  tables: DatabaseTableSpec[];
}

export const FmcgSchemaAndPreview: React.FC<FmcgSchemaAndPreviewProps> = ({ tables }) => {
  const [selectedTable, setSelectedTable] = useState<string>(tables[0]?.tableName || 'products');
  const activeTable = tables.find((t) => t.tableName === selectedTable) || tables[0];

  return (
    <div className="space-y-8">
      {/* Interactive PostgreSQL ER Schema Explorer */}
      <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold text-[#173DA3] dark:text-[#7EA2FF]">
              PostgreSQL Relational Architecture · ER Schema Explorer
            </p>
            <h3 className="text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-0.5">
              Core Entity-Relationship Model
            </h3>
          </div>
          <span className="font-mono text-xs text-[#5B687A] dark:text-[#96A3B6]">
            {tables.length} Core Tables · 3NF Normalized
          </span>
        </div>

        {/* Table selector grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-6">
          {tables.map((t) => {
            const isActive = t.tableName === activeTable?.tableName;
            return (
              <button
                key={t.tableName}
                type="button"
                onClick={() => setSelectedTable(t.tableName)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-[10px] border text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1F3F] text-white border-[#0B1F3F] dark:bg-[#1F4FD1] dark:border-[#1F4FD1]'
                    : 'bg-white dark:bg-[#0A1322] text-[#2A3648] dark:text-[#C9D3E1] border-[#DFE4EB] dark:border-[#1F2E46] hover:border-[#1F4FD1]'
                }`}
              >
                <Database className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono text-xs truncate">{t.tableName}</span>
              </button>
            );
          })}
        </div>

        {activeTable && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] overflow-hidden">
              <div className="px-4 py-3 bg-[#F4F6F9] dark:bg-[#0F1B2E] border-b border-[#DFE4EB] dark:border-[#1F2E46] flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                  {activeTable.tableName}
                </span>
                <span className="text-xs text-[#5B687A] dark:text-[#96A3B6]">
                  {activeTable.columns.length} columns
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                      <th className="py-2.5 px-4 font-medium">Column</th>
                      <th className="py-2.5 px-4 font-medium">SQL Type</th>
                      <th className="py-2.5 px-4 font-medium">Constraint</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46]">
                    {activeTable.columns.map((col) => (
                      <tr key={col.name} className="text-[#2A3648] dark:text-[#C9D3E1]">
                        <td className="py-2.5 px-4 font-mono font-medium flex items-center gap-1.5">
                          {col.constraint?.includes('PK') && (
                            <KeyRound className="w-3 h-3 text-[#1F4FD1] dark:text-[#7EA2FF] shrink-0" />
                          )}
                          {col.constraint?.includes('FK') && (
                            <Link2 className="w-3 h-3 text-[#B0873A] dark:text-[#D8B56F] shrink-0" />
                          )}
                          {col.name}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[#5B687A] dark:text-[#96A3B6]">
                          {col.type}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[#173DA3] dark:text-[#7EA2FF]">
                          {col.constraint || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-[10px] bg-white dark:bg-[#0A1322] border border-[#DFE4EB] dark:border-[#1F2E46]">
                <p className="text-xs font-medium text-[#5B687A] dark:text-[#96A3B6] mb-1">
                  Table Responsibility
                </p>
                <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] leading-relaxed">
                  {activeTable.purpose}
                </p>
              </div>
              <div className="p-4 rounded-[10px] bg-white dark:bg-[#0A1322] border border-[#DFE4EB] dark:border-[#1F2E46]">
                <p className="text-xs font-medium text-[#5B687A] dark:text-[#96A3B6] mb-2">
                  Foreign Key &amp; Cardinality Links
                </p>
                <ul className="space-y-1.5">
                  {activeTable.relationships.map((rel) => (
                    <li
                      key={rel}
                      className="font-mono text-xs text-[#2A3648] dark:text-[#C9D3E1] flex items-center gap-2"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#1F4FD1] dark:text-[#7EA2FF] shrink-0" />
                      {rel}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Structural Software Dashboard Interface Preview (clearly labeled as UI wireframe/prototype) */}
      <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-semibold text-[#173DA3] dark:text-[#7EA2FF]">
              Software Interface Design Preview · Illustrative Structure
            </p>
            <h3 className="text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-0.5">
              Operational Control View (Inventory, FEFO Expiry &amp; Replenishment)
            </h3>
          </div>
          <span className="text-xs text-[#5B687A] dark:text-[#96A3B6]">
            Representative UI Layout (Sample Records)
          </span>
        </div>

        <div className="rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] p-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Active SKU Catalog', value: 'Schema Ready', sub: 'products table' },
              { label: 'FEFO Expiry Queue', value: 'Windowed SQL', sub: 'product_batches' },
              { label: 'Reorder Thresholds', value: 'Rule Check', sub: 'qty <= reorder_point' },
              { label: 'Audit Ledger', value: 'Append-Only', sub: 'stock_movements' },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3 rounded-[10px] bg-[#F4F6F9] dark:bg-[#0F1B2E] border border-[#DFE4EB] dark:border-[#1F2E46]"
              >
                <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">{item.label}</p>
                <p className="text-sm font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mt-1">
                  {item.value}
                </p>
                <p className="font-mono text-[11px] text-[#173DA3] dark:text-[#7EA2FF] mt-0.5">
                  {item.sub}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DFE4EB] dark:border-[#1F2E46] text-[#5B687A] dark:text-[#96A3B6]">
                  <th className="py-2.5 px-4 font-medium">Sample Batch Slot</th>
                  <th className="py-2.5 px-4 font-medium">Category</th>
                  <th className="py-2.5 px-4 font-medium">Warehouse</th>
                  <th className="py-2.5 px-4 font-medium">Dispatch Priority</th>
                  <th className="py-2.5 px-4 font-medium">Replenishment State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE4EB] dark:divide-[#1F2E46] text-[#2A3648] dark:text-[#C9D3E1]">
                <tr>
                  <td className="py-2.5 px-4 font-mono">BATCH-DAIRY-01</td>
                  <td className="py-2.5 px-4">Perishable Beverages</td>
                  <td className="py-2.5 px-4">Multan Hub A</td>
                  <td className="py-2.5 px-4 font-medium text-[#B0873A] dark:text-[#D8B56F]">
                    FEFO Priority (Near Window)
                  </td>
                  <td className="py-2.5 px-4">Below Reorder Point</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono">BATCH-GRAIN-04</td>
                  <td className="py-2.5 px-4">Dry Staples</td>
                  <td className="py-2.5 px-4">Multan Hub B</td>
                  <td className="py-2.5 px-4">Standard Queue</td>
                  <td className="py-2.5 px-4 text-[#173DA3] dark:text-[#7EA2FF]">Healthy Coverage</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono">BATCH-CARE-09</td>
                  <td className="py-2.5 px-4">Personal Care</td>
                  <td className="py-2.5 px-4">Multan Hub A</td>
                  <td className="py-2.5 px-4">Slow-Moving Monitor</td>
                  <td className="py-2.5 px-4">Hold New Orders</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
