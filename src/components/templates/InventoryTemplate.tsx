import React, { useMemo, useState } from 'react';
import {
  Boxes,
  AlertTriangle,
  TrendingUp,
  Plus,
  Minus,
  Search,
  PackagePlus,
  History,
  Warehouse,
} from 'lucide-react';
import { TemplateExperienceBar } from './TemplateExperienceBar';

export interface InventoryTemplateProps {
  onRequestTemplate: (name: string) => void;
}

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Electronics' | 'Packaging' | 'Apparel' | 'Hardware';
  bin: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
}

interface MovementLog {
  id: string;
  sku: string;
  name: string;
  delta: number;
  time: string;
}

const INITIAL_ITEMS: InventoryItem[] = [
  {
    id: 'inv-1',
    sku: 'ELC-4012',
    name: 'Wireless Barcode Scanner Pro',
    category: 'Electronics',
    bin: 'Aisle A • Rack 2',
    stock: 42,
    reorderLevel: 15,
    unitPrice: 3450,
  },
  {
    id: 'inv-2',
    sku: 'PKG-1108',
    name: 'Kraft Corrugated Shipping Box (M)',
    category: 'Packaging',
    bin: 'Aisle C • Rack 1',
    stock: 12,
    reorderLevel: 25,
    unitPrice: 48,
  },
  {
    id: 'inv-3',
    sku: 'APP-2204',
    name: 'Heavyweight Cotton Hoodie — Slate',
    category: 'Apparel',
    bin: 'Aisle B • Rack 4',
    stock: 64,
    reorderLevel: 20,
    unitPrice: 1190,
  },
  {
    id: 'inv-4',
    sku: 'HRD-8810',
    name: 'Thermal Label Printer 4x6',
    category: 'Hardware',
    bin: 'Aisle A • Rack 5',
    stock: 4,
    reorderLevel: 8,
    unitPrice: 7800,
  },
  {
    id: 'inv-5',
    sku: 'PKG-1142',
    name: 'Biodegradable Mailer Pouches (100pc)',
    category: 'Packaging',
    bin: 'Aisle C • Rack 3',
    stock: 0,
    reorderLevel: 10,
    unitPrice: 620,
  },
];

export const InventoryTemplate: React.FC<InventoryTemplateProps> = ({ onRequestTemplate }) => {
  const [items, setItems] = useState<InventoryItem[]>(INITIAL_ITEMS);
  const [category, setCategory] = useState<'All' | InventoryItem['category']>('All');
  const [search, setSearch] = useState('');
  const [movements, setMovements] = useState<MovementLog[]>([
    { id: 'm-1', sku: 'ELC-4012', name: 'Wireless Barcode Scanner Pro', delta: +10, time: '10:15 AM' },
    { id: 'm-2', sku: 'PKG-1108', name: 'Kraft Corrugated Shipping Box (M)', delta: -15, time: '11:02 AM' },
  ]);

  // Quick Add SKU State
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCategory, setNewCategory] = useState<InventoryItem['category']>('Electronics');
  const [newStock, setNewStock] = useState('25');
  const [newPrice, setNewPrice] = useState('950');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.bin.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [items, category, search]);

  const metrics = useMemo(() => {
    const totalUnits = items.reduce((sum, i) => sum + i.stock, 0);
    const lowStockCount = items.filter((i) => i.stock > 0 && i.stock <= i.reorderLevel).length;
    const outOfStockCount = items.filter((i) => i.stock === 0).length;
    const totalValue = items.reduce((sum, i) => sum + i.stock * i.unitPrice, 0);
    return { totalUnits, lowStockCount, outOfStockCount, totalValue };
  }, [items]);

  const adjustStock = (id: string, delta: number) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextStock = Math.max(0, target.stock + delta);
    const actualDelta = nextStock - target.stock;
    if (actualDelta === 0) return;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stock: nextStock } : item))
    );
    setMovements((prev) => [
      {
        id: `m-${Date.now()}`,
        sku: target.sku,
        name: target.name,
        delta: actualDelta,
        time: 'Just now',
      },
      ...prev.slice(0, 7),
    ]);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSku.trim()) return;
    const created: InventoryItem = {
      id: `inv-${Date.now()}`,
      sku: newSku.trim().toUpperCase(),
      name: newName.trim(),
      category: newCategory,
      bin: 'Aisle D • Rack 1',
      stock: Math.max(0, Number(newStock) || 0),
      reorderLevel: 10,
      unitPrice: Math.max(1, Number(newPrice) || 100),
    };
    setItems((prev) => [created, ...prev]);
    setMovements((prev) => [
      {
        id: `m-${Date.now()}`,
        sku: created.sku,
        name: created.name,
        delta: created.stock,
        time: 'Just now',
      },
      ...prev.slice(0, 7),
    ]);
    setNewName('');
    setNewSku('');
    setShowAdd(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#111827]">
      <TemplateExperienceBar
        activeSlug="inventory"
        title="StockFlow Inventory OS"
        onRequestTemplate={onRequestTemplate}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Bar */}
        <div className="bg-white rounded-2xl border border-emerald-900/10 p-5 sm:p-6 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 shrink-0">
              <Warehouse className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                StockFlow Inventory OS
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Real-time SKU stock control, low-stock reorder alerts &amp; live warehouse valuation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-sm cursor-pointer shrink-0"
          >
            <PackagePlus className="w-4 h-4" />
            <span>{showAdd ? 'Cancel' : 'Add New SKU'}</span>
          </button>
        </div>

        {/* Inline Add SKU Drawer */}
        {showAdd && (
          <form
            onSubmit={handleAddItem}
            className="bg-white rounded-2xl border border-emerald-200 p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-sm"
          >
            <input
              type="text"
              required
              value={newSku}
              onChange={(e) => setNewSku(e.target.value)}
              placeholder="SKU (e.g. ELC-901)"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
            />
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Product name"
              className="lg:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as InventoryItem['category'])}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white"
            >
              <option value="Electronics">Electronics</option>
              <option value="Packaging">Packaging</option>
              <option value="Apparel">Apparel</option>
              <option value="Hardware">Hardware</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Qty"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
              <input
                type="number"
                min={1}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="₹ Price"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
            >
              Save SKU
            </button>
          </form>
        )}

        {/* Live Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Total SKUs</span>
              <Boxes className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{items.length}</p>
            <span className="text-[11px] text-slate-500">{metrics.totalUnits} total units</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Stock Valuation</span>
              <TrendingUp className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              ₹{metrics.totalValue.toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-emerald-700 font-semibold">Live auto-calculated</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Low Stock Alerts</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-amber-700 mt-1">
              {metrics.lowStockCount}
            </p>
            <span className="text-[11px] text-slate-500">Below reorder threshold</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Out of Stock</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-rose-700 mt-1">
              {metrics.outOfStockCount}
            </p>
            <span className="text-[11px] text-slate-500">Needs immediate restock</span>
          </div>
        </div>

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Stock Table */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU, item, or bin…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(['All', 'Electronics', 'Packaging', 'Apparel', 'Hardware'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      category === cat
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[580px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-2">SKU / Item</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2">Unit Price</th>
                    <th className="py-3 px-2 text-right">Stock In / Out</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredItems.map((item) => {
                    const status =
                      item.stock === 0
                        ? { label: 'Out of Stock', cls: 'bg-rose-50 text-rose-700' }
                        : item.stock <= item.reorderLevel
                          ? { label: 'Low Stock', cls: 'bg-amber-50 text-amber-700' }
                          : { label: 'In Stock', cls: 'bg-emerald-50 text-emerald-700' };

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-2">
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-xs font-mono text-slate-400">
                            {item.sku} • {item.bin}
                          </p>
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${status.cls}`}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td className="py-3 px-2 font-mono text-xs text-slate-700">
                          ₹{item.unitPrice.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => adjustStock(item.id, -5)}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-[11px] font-mono font-bold cursor-pointer"
                            >
                              -5
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustStock(item.id, -1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-100 hover:text-rose-700 flex items-center justify-center cursor-pointer"
                              aria-label="Decrease stock by 1"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center font-mono font-bold text-slate-900">
                              {item.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustStock(item.id, 1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 flex items-center justify-center cursor-pointer"
                              aria-label="Increase stock by 1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustStock(item.id, 10)}
                              className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-mono font-bold cursor-pointer"
                            >
                              +10
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Stock Movements Feed */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-4 h-4 text-emerald-700" />
              <h2 className="text-base font-bold text-slate-900">Live Stock Activity</h2>
            </div>
            <div className="space-y-2.5">
              {movements.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{m.name}</p>
                    <p className="text-[11px] font-mono text-slate-400">
                      {m.sku} • {m.time}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold shrink-0 ${
                      m.delta > 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {m.delta > 0 ? `+${m.delta}` : m.delta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
