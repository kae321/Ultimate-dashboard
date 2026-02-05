import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  AlertTriangle,
  DollarSign,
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

const Finance = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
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

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'critical': return 'text-failure';
      case 'high': return 'text-warning';
      case 'medium': return 'text-terminal';
      default: return 'text-zinc-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-zinc-500">LOADING FINANCIAL DATA...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="finance-terminal">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase text-foreground">
            FINANCE TERMINAL
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Bloomberg-style financial overview • Risk exposure analysis
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300"
              data-testid="add-finance-entry"
            >
              <Plus size={14} className="mr-2" />
              ADD ENTRY
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-obsidian border-zinc-800">
            <DialogHeader>
              <DialogTitle className="font-heading tracking-widest uppercase text-terminal">
                NEW FINANCIAL ENTRY
              </DialogTitle>
              <DialogDescription className="sr-only">
                Add a new financial entry to track assets, liabilities, income or expenses
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Select
                value={newEntry.category}
                onValueChange={(v) => setNewEntry({ ...newEntry, category: v })}
              >
                <SelectTrigger className="bg-void border-zinc-800">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="bg-obsidian border-zinc-800">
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
                className="bg-void border-zinc-800 font-mono"
              />
              <Input
                placeholder="Amount"
                type="number"
                value={newEntry.amount}
                onChange={(e) => setNewEntry({ ...newEntry, amount: e.target.value })}
                className="bg-void border-zinc-800 font-mono"
              />
              <Select
                value={newEntry.risk_level}
                onValueChange={(v) => setNewEntry({ ...newEntry, risk_level: v })}
              >
                <SelectTrigger className="bg-void border-zinc-800">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent className="bg-obsidian border-zinc-800">
                  <SelectItem value="low">LOW RISK</SelectItem>
                  <SelectItem value="medium">MEDIUM RISK</SelectItem>
                  <SelectItem value="high">HIGH RISK</SelectItem>
                  <SelectItem value="critical">CRITICAL RISK</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleCreate}
                className="w-full bg-terminal text-black hover:bg-terminal/80"
              >
                CREATE ENTRY
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards - Bloomberg Style */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-obsidian border border-zinc-800 p-3">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={12} className="text-terminal" />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">NET WORTH</span>
          </div>
          <span className={cn(
            "font-mono text-xl font-bold",
            netWorth >= 0 ? 'text-success' : 'text-failure'
          )}>
            ${netWorth.toLocaleString()}
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={12} className="text-success" />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">ASSETS</span>
          </div>
          <span className="font-mono text-xl font-bold text-success">
            ${totalAssets.toLocaleString()}
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown size={12} className="text-failure" />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">LIABILITIES</span>
          </div>
          <span className="font-mono text-xl font-bold text-failure">
            ${totalLiabilities.toLocaleString()}
          </span>
        </div>
        <div className="bg-obsidian border border-zinc-800 p-3">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={12} className={cashFlow >= 0 ? 'text-success' : 'text-failure'} />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">CASH FLOW</span>
          </div>
          <span className={cn(
            "font-mono text-xl font-bold",
            cashFlow >= 0 ? 'text-success' : 'text-failure'
          )}>
            ${cashFlow.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Data Tables - Bloomberg Terminal Style */}
      <div className="grid grid-cols-2 gap-4">
        {/* Assets Table */}
        <div className="bg-obsidian border border-zinc-800 overflow-hidden">
          <div className="bg-void px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="font-mono text-xs text-terminal uppercase tracking-widest">ASSETS</span>
            <span className="font-mono text-xs text-zinc-500">{assets.length} items</span>
          </div>
          <table className="w-full bloomberg-table">
            <thead>
              <tr>
                <th>NAME</th>
                <th className="text-right">VALUE</th>
                <th className="text-center">RISK</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {assets.map((entry) => (
                <tr key={entry.id} className="hover:bg-zinc-900/50">
                  <td className="text-zinc-300">{entry.name}</td>
                  <td className="text-right text-success">${entry.amount.toLocaleString()}</td>
                  <td className={cn("text-center uppercase text-[10px]", getRiskColor(entry.risk_level))}>
                    {entry.risk_level}
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-zinc-600 py-4">No assets recorded</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Liabilities Table */}
        <div className="bg-obsidian border border-zinc-800 overflow-hidden">
          <div className="bg-void px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="font-mono text-xs text-failure uppercase tracking-widest">LIABILITIES</span>
            <span className="font-mono text-xs text-zinc-500">{liabilities.length} items</span>
          </div>
          <table className="w-full bloomberg-table">
            <thead>
              <tr>
                <th>NAME</th>
                <th className="text-right">VALUE</th>
                <th className="text-center">RISK</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liabilities.map((entry) => (
                <tr key={entry.id} className="hover:bg-zinc-900/50">
                  <td className="text-zinc-300">{entry.name}</td>
                  <td className="text-right text-failure">${entry.amount.toLocaleString()}</td>
                  <td className={cn("text-center uppercase text-[10px]", getRiskColor(entry.risk_level))}>
                    {entry.risk_level}
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
              {liabilities.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-zinc-600 py-4">No liabilities recorded</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Income & Expenses */}
      <div className="grid grid-cols-2 gap-4">
        {/* Income Table */}
        <div className="bg-obsidian border border-zinc-800 overflow-hidden">
          <div className="bg-void px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="font-mono text-xs text-success uppercase tracking-widest">INCOME</span>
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
                <tr key={entry.id} className="hover:bg-zinc-900/50">
                  <td className="text-zinc-300">{entry.name}</td>
                  <td className="text-right text-success">${entry.amount.toLocaleString()}</td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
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
        <div className="bg-obsidian border border-zinc-800 overflow-hidden">
          <div className="bg-void px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="font-mono text-xs text-warning uppercase tracking-widest">EXPENSES</span>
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
                <tr key={entry.id} className="hover:bg-zinc-900/50">
                  <td className="text-zinc-300">{entry.name}</td>
                  <td className="text-right text-warning">${entry.amount.toLocaleString()}</td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-1 hover:bg-failure/20 text-zinc-600 hover:text-failure transition-colors"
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
          className="p-4 border border-failure bg-failure/5 flex items-center gap-4 alert-critical"
        >
          <AlertTriangle size={18} className="text-failure" />
          <div className="flex-1">
            <span className="font-mono text-xs text-failure">
              HIGH RISK EXPOSURE DETECTED • {entries.filter(e => e.risk_level === 'critical' || e.risk_level === 'high').length} items require attention
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Finance;
