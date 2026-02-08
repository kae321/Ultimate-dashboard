import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  AlertTriangle,
  DollarSign,
  X,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getFinanceEntries, createFinanceEntry, deleteFinanceEntry } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ResponsiveSankey } from '@nivo/sankey';
import { ResponsiveLine } from '@nivo/line';

// Kanban Card Component for Asset/Liability breakdown
const KanbanBreakdown = ({ entries, category, onClose, onDelete }) => {
  const groupedEntries = entries.reduce((acc, entry) => {
    const type = entry.risk_level || 'low';
    if (!acc[type]) acc[type] = [];
    acc[type].push(entry);
    return acc;
  }, {});

  const columns = ['low', 'medium', 'high', 'critical'];
  const columnLabels = {
    low: 'LOW RISK',
    medium: 'MEDIUM RISK', 
    high: 'HIGH RISK',
    critical: 'CRITICAL'
  };
  const columnColors = {
    low: 'border-cyan-500/30',
    medium: 'border-amber-500/30',
    high: 'border-orange-500/30',
    critical: 'border-pink-500/30'
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm"
      onClick={(e) => { e.stopPropagation(); onClose(); }}
      data-testid="kanban-overlay"
    >
      <div 
        className="w-full max-w-6xl glass-card p-6 max-h-[80vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-2xl uppercase tracking-wider neon-text-cyan">
            {category.toUpperCase()} BREAKDOWN
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 transition-colors">
            <X size={20} className="text-zinc-400" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {columns.map((col) => (
            <div key={col} className={cn("border p-4 glass-card", columnColors[col])}>
              <h3 className="font-heading text-xs uppercase tracking-widest text-zinc-400 mb-4">
                {columnLabels[col]}
              </h3>
              <div className="space-y-3">
                {(groupedEntries[col] || []).map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    className="kanban-card p-3"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm text-zinc-200">{entry.name}</span>
                      <button
                        onClick={() => onDelete(entry.id)}
                        className="p-1 hover:bg-pink-500/20 text-zinc-600 hover:text-pink-400"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <span className={cn(
                      "font-mono text-lg font-bold",
                      category === 'asset' ? 'text-cyan-400' : 'text-pink-400'
                    )}>
                      ${entry.amount.toLocaleString()}
                    </span>
                    {entry.notes && (
                      <p className="text-[10px] text-zinc-600 mt-2">{entry.notes}</p>
                    )}
                  </motion.div>
                ))}
                {(!groupedEntries[col] || groupedEntries[col].length === 0) && (
                  <div className="text-center py-4 text-zinc-700 text-xs">
                    No items
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// Sankey Chart for Financial Flow
const FinancialSankey = ({ entries }) => {
  const assets = entries.filter(e => e.category === 'asset');
  const liabilities = entries.filter(e => e.category === 'liability');
  const income = entries.filter(e => e.category === 'income');
  const expenses = entries.filter(e => e.category === 'expense');

  const nodes = [
    { id: 'Income' },
    { id: 'Assets' },
    { id: 'Expenses' },
    { id: 'Liabilities' },
    { id: 'Net Worth' },
  ];

  const totalIncome = income.reduce((s, e) => s + e.amount, 0);
  const totalAssets = assets.reduce((s, e) => s + e.amount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalLiabilities = liabilities.reduce((s, e) => s + e.amount, 0);

  const links = [];
  if (totalIncome > 0) {
    links.push({ source: 'Income', target: 'Assets', value: Math.max(totalIncome * 0.6, 1) });
    links.push({ source: 'Income', target: 'Expenses', value: Math.max(totalIncome * 0.4, 1) });
  }
  if (totalAssets > 0) {
    links.push({ source: 'Assets', target: 'Net Worth', value: Math.max(totalAssets, 1) });
  }
  if (totalLiabilities > 0) {
    links.push({ source: 'Liabilities', target: 'Expenses', value: Math.max(totalLiabilities * 0.1, 1) });
  }

  if (links.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
        Add financial entries to see flow visualization
      </div>
    );
  }

  return (
    <ResponsiveSankey
      data={{ nodes, links }}
      margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
      align="justify"
      colors={['#00fff9', '#ff00ff', '#EAB308', '#EF4444', '#22c55e']}
      nodeOpacity={1}
      nodeThickness={18}
      nodeInnerPadding={3}
      nodeBorderWidth={0}
      linkOpacity={0.3}
      linkHoverOpacity={0.6}
      linkContract={3}
      enableLinkGradient={true}
      labelPosition="outside"
      labelOrientation="horizontal"
      labelPadding={16}
      labelTextColor="#E4E4E7"
      theme={{
        labels: { text: { fontSize: 11, fontFamily: 'JetBrains Mono' } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid #27272A' } }
      }}
    />
  );
};

// Trend Line Chart
const TrendChart = ({ data, title }) => {
  const chartData = [{
    id: title,
    data: data.map((value, index) => ({ x: `Day ${index + 1}`, y: value }))
  }];

  return (
    <ResponsiveLine
      data={chartData}
      margin={{ top: 10, right: 20, bottom: 30, left: 50 }}
      xScale={{ type: 'point' }}
      yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
      curve="monotoneX"
      axisBottom={{ tickSize: 0, tickPadding: 10 }}
      axisLeft={{ tickSize: 0, tickPadding: 10 }}
      enableGridX={false}
      gridYValues={5}
      colors={['#00fff9']}
      lineWidth={2}
      pointSize={6}
      pointColor="#030308"
      pointBorderWidth={2}
      pointBorderColor="#00fff9"
      enableArea={true}
      areaOpacity={0.1}
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 10 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
        crosshair: { line: { stroke: '#00fff9' } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

const Finance = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [kanbanView, setKanbanView] = useState(null); // 'asset' or 'liability'
  const [newEntry, setNewEntry] = useState({
    category: 'asset',
    name: '',
    amount: '',
    risk_level: 'low',
    notes: '',
  });

  const fetchEntries = async () => {
    try {
      const response = await getFinanceEntries();
      setEntries(response.data);
    } catch (error) {
      toast.error('Failed to load finance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleCreate = async () => {
    if (!newEntry.name || !newEntry.amount) {
      toast.error('Name and amount are required');
      return;
    }
    try {
      await createFinanceEntry({
        ...newEntry,
        amount: parseFloat(newEntry.amount),
      });
      toast.success('Entry created');
      setDialogOpen(false);
      setNewEntry({ category: 'asset', name: '', amount: '', risk_level: 'low', notes: '' });
      fetchEntries();
    } catch (error) {
      toast.error('Failed to create entry');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFinanceEntry(id);
      toast.success('Entry deleted');
      fetchEntries();
    } catch (error) {
      toast.error('Failed to delete entry');
    }
  };

  const assets = entries.filter(e => e.category === 'asset');
  const liabilities = entries.filter(e => e.category === 'liability');
  const income = entries.filter(e => e.category === 'income');
  const expenses = entries.filter(e => e.category === 'expense');

  const totalAssets = assets.reduce((sum, e) => sum + e.amount, 0);
  const totalLiabilities = liabilities.reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = income.reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netWorth = totalAssets - totalLiabilities;
  const cashFlow = totalIncome - totalExpenses;

  // Mock trend data
  const trendData = [netWorth * 0.85, netWorth * 0.88, netWorth * 0.92, netWorth * 0.95, netWorth * 0.97, netWorth, netWorth * 1.02];

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'critical': return 'text-pink-400';
      case 'high': return 'text-orange-400';
      case 'medium': return 'text-amber-400';
      default: return 'text-zinc-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-cyan-400 neon-text-cyan">LOADING FINANCIAL DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="finance-terminal">
      {/* Kanban Overlay */}
      <AnimatePresence>
        {kanbanView && (
          <KanbanBreakdown
            entries={kanbanView === 'asset' ? assets : liabilities}
            category={kanbanView}
            onClose={() => setKanbanView(null)}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-cyan">
            FINANCE TERMINAL
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Bloomberg-style financial overview • Sankey flow visualization
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="liquid-btn text-cyan-400 hover:text-cyan-300"
              data-testid="add-finance-entry"
            >
              <Plus size={14} className="mr-2" />
              ADD ENTRY
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-cyan-500/20">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase neon-text-cyan">
                NEW FINANCIAL ENTRY
              </DialogTitle>
              <DialogDescription className="text-zinc-500 text-xs">
                Add assets, liabilities, income or expenses
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Select
                value={newEntry.category}
                onValueChange={(v) => setNewEntry({ ...newEntry, category: v })}
              >
                <SelectTrigger className="glass-card border-cyan-500/20">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="glass-card border-cyan-500/20">
                  <SelectItem value="asset">ASSET</SelectItem>
                  <SelectItem value="liability">LIABILITY</SelectItem>
                  <SelectItem value="income">INCOME</SelectItem>
                  <SelectItem value="expense">EXPENSE</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Name"
                value={newEntry.name}
                onChange={(e) => setNewEntry({ ...newEntry, name: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <Input
                placeholder="Amount"
                type="number"
                value={newEntry.amount}
                onChange={(e) => setNewEntry({ ...newEntry, amount: e.target.value })}
                className="glass-card border-cyan-500/20 font-mono"
              />
              <Select
                value={newEntry.risk_level}
                onValueChange={(v) => setNewEntry({ ...newEntry, risk_level: v })}
              >
                <SelectTrigger className="glass-card border-cyan-500/20">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent className="glass-card border-cyan-500/20">
                  <SelectItem value="low">LOW RISK</SelectItem>
                  <SelectItem value="medium">MEDIUM RISK</SelectItem>
                  <SelectItem value="high">HIGH RISK</SelectItem>
                  <SelectItem value="critical">CRITICAL RISK</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleCreate}
                className="w-full bg-cyan-500 text-black hover:bg-cyan-400 font-heading tracking-wider"
              >
                CREATE ENTRY
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards - Clickable for Kanban */}
      <div className="grid grid-cols-4 gap-3">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          onClick={() => setKanbanView('asset')}
          className="glass-card p-4 cursor-pointer neon-border-pulse"
          data-testid="assets-card"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-cyan-400" />
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">ASSETS</span>
            </div>
            <ChevronRight size={14} className="text-cyan-400" />
          </div>
          <span className="font-mono text-2xl font-bold text-cyan-400 neon-text-cyan">
            ${totalAssets.toLocaleString()}
          </span>
          <p className="text-[10px] text-zinc-600 mt-1">Click to view breakdown</p>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.02 }}
          onClick={() => setKanbanView('liability')}
          className="glass-card p-4 cursor-pointer"
          data-testid="liabilities-card"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TrendingDown size={14} className="text-pink-400" />
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">LIABILITIES</span>
            </div>
            <ChevronRight size={14} className="text-pink-400" />
          </div>
          <span className="font-mono text-2xl font-bold text-pink-400">
            ${totalLiabilities.toLocaleString()}
          </span>
          <p className="text-[10px] text-zinc-600 mt-1">Click to view breakdown</p>
        </motion.div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={14} className={netWorth >= 0 ? 'text-cyan-400' : 'text-pink-400'} />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">NET WORTH</span>
          </div>
          <span className={cn(
            "font-mono text-2xl font-bold",
            netWorth >= 0 ? 'text-cyan-400 neon-text-cyan' : 'text-pink-400'
          )}>
            ${netWorth.toLocaleString()}
          </span>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={14} className={cashFlow >= 0 ? 'text-green-400' : 'text-pink-400'} />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">CASH FLOW</span>
          </div>
          <span className={cn(
            "font-mono text-2xl font-bold",
            cashFlow >= 0 ? 'text-green-400' : 'text-pink-400'
          )}>
            ${cashFlow.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Sankey Flow */}
        <div className="glass-card p-4">
          <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4">
            FINANCIAL FLOW
          </h3>
          <div className="h-64">
            <FinancialSankey entries={entries} />
          </div>
        </div>

        {/* Net Worth Trend */}
        <div className="glass-card p-4">
          <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4">
            NET WORTH TREND
          </h3>
          <div className="h-64">
            <TrendChart data={trendData} title="Net Worth" />
          </div>
        </div>
      </div>

      {/* Data Tables - Bloomberg Style */}
      <div className="grid grid-cols-2 gap-4">
        {/* Income Table */}
        <div className="glass-card overflow-hidden">
          <div className="px-4 py-3 border-b border-cyan-500/10 flex items-center justify-between">
            <span className="font-mono text-xs text-green-400 uppercase tracking-widest">INCOME</span>
            <span className="font-mono text-xs text-zinc-500">${totalIncome.toLocaleString()}/mo</span>
          </div>
          <table className="w-full bloomberg-table">
            <thead>
              <tr>
                <th>SOURCE</th>
                <th className="text-right">AMOUNT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {income.map((entry) => (
                <tr key={entry.id}>
                  <td className="text-zinc-300">{entry.name}</td>
                  <td className="text-right text-green-400">${entry.amount.toLocaleString()}</td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-1 hover:bg-pink-500/20 text-zinc-600 hover:text-pink-400 transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
              {income.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-zinc-600 py-4">No income recorded</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Expenses Table */}
        <div className="glass-card overflow-hidden">
          <div className="px-4 py-3 border-b border-cyan-500/10 flex items-center justify-between">
            <span className="font-mono text-xs text-amber-400 uppercase tracking-widest">EXPENSES</span>
            <span className="font-mono text-xs text-zinc-500">${totalExpenses.toLocaleString()}/mo</span>
          </div>
          <table className="w-full bloomberg-table">
            <thead>
              <tr>
                <th>EXPENSE</th>
                <th className="text-right">AMOUNT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((entry) => (
                <tr key={entry.id}>
                  <td className="text-zinc-300">{entry.name}</td>
                  <td className="text-right text-amber-400">${entry.amount.toLocaleString()}</td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-1 hover:bg-pink-500/20 text-zinc-600 hover:text-pink-400 transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-zinc-600 py-4">No expenses recorded</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Alert */}
      {entries.some(e => e.risk_level === 'critical' || e.risk_level === 'high') && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 glass-card border-pink-500/30 flex items-center gap-4 critical-pulse"
        >
          <AlertTriangle size={18} className="text-pink-400" />
          <div className="flex-1">
            <span className="font-mono text-xs text-pink-400">
              HIGH RISK EXPOSURE DETECTED • {entries.filter(e => e.risk_level === 'critical' || e.risk_level === 'high').length} items require attention
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Finance;
