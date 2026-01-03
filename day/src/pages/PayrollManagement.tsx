import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, DollarSign, Users, TrendingUp, Search, Edit2 } from 'lucide-react';
import { format } from 'date-fns';

interface PayrollRecord {
  id: string;
  user_id: string;
  month: number;
  year: number;
  basic_salary: number;
  allowances: number | null;
  deductions: number | null;
  net_salary: number;
  status: string;
  paid_at: string | null;
  profiles?: {
    first_name: string;
    last_name: string;
    email: string;
    department: string | null;
  };
}

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string | null;
}

const PayrollManagement: React.FC = () => {
  const { role } = useAuth();
  const { toast } = useToast();
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    user_id: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basic_salary: '',
    allowances: '',
    deductions: '',
    status: 'pending',
  });

  const isAdmin = role === 'admin';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch payroll records
      const payrollResult = await api.getAllPayroll();
      if (payrollResult.error) {
        throw new Error(payrollResult.error);
      }
      
      const payrollData = payrollResult.data?.payroll || [];
      
      // Fetch employees for dropdown
      const usersResult = await api.getAllUsers();
      const employeesData = usersResult.data?.users || [];
      setEmployees(employeesData as Employee[]);
      
      // Map payroll with user data
      const employeesMap = new Map(employeesData.map((e: any) => [e.id, e]));
      const payrollWithProfiles = payrollData.map((record: any) => ({
        ...record,
        profiles: employeesMap.get(record.user_id),
      }));
      
      setPayroll(payrollWithProfiles as PayrollRecord[]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payrollData = {
        user_id: formData.user_id,
        month: formData.month,
        year: formData.year,
        basic_salary: parseFloat(formData.basic_salary) || 0,
        allowances: parseFloat(formData.allowances) || 0,
        deductions: parseFloat(formData.deductions) || 0,
        status: formData.status,
        paid_at: formData.status === 'paid' ? new Date().toISOString() : null,
      };

      if (editingId) {
        // TODO: Add update endpoint to API
        toast({ title: 'Error', description: 'Update not yet implemented', variant: 'destructive' });
      } else {
        const result = await api.createPayroll({
          user_id: formData.user_id,
          month: formData.month,
          year: formData.year,
          basic_salary: parseFloat(formData.basic_salary) || 0,
          allowances: parseFloat(formData.allowances) || 0,
          deductions: parseFloat(formData.deductions) || 0,
        });
        if (result.error) throw new Error(result.error);
        toast({ title: 'Success', description: 'Payroll record created' });
      }

      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save payroll record',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (record: PayrollRecord) => {
    setEditingId(record.id);
    setFormData({
      user_id: record.user_id,
      month: record.month,
      year: record.year,
      basic_salary: record.basic_salary.toString(),
      allowances: (record.allowances || 0).toString(),
      deductions: (record.deductions || 0).toString(),
      status: record.status,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      user_id: '',
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      basic_salary: '',
      allowances: '',
      deductions: '',
      status: 'pending',
    });
  };

  const getMonthName = (month: number) => {
    return format(new Date(2024, month - 1), 'MMMM');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <span className="dayflow-badge-success">Paid</span>;
      case 'pending':
        return <span className="dayflow-badge-warning">Pending</span>;
      default:
        return <span className="dayflow-badge-muted">{status}</span>;
    }
  };

  const filteredPayroll = payroll.filter((record) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      record.profiles?.first_name?.toLowerCase().includes(searchLower) ||
      record.profiles?.last_name?.toLowerCase().includes(searchLower) ||
      record.profiles?.email?.toLowerCase().includes(searchLower)
    );
  });

  // Calculate stats
  const totalPaid = payroll
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.net_salary, 0);
  const pendingPayments = payroll.filter((p) => p.status === 'pending').length;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Payroll Management</h1>
            <p className="text-muted-foreground mt-1">Manage employee salaries and payments</p>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64 dayflow-input"
              />
            </div>
            {isAdmin && (
              <Dialog
                open={dialogOpen}
                onOpenChange={(open) => {
                  setDialogOpen(open);
                  if (!open) resetForm();
                }}
              >
                <DialogTrigger asChild>
                  <Button className="dayflow-btn-primary">
                    <Plus className="w-5 h-5 mr-2" />
                    Add Payroll
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="font-display">
                      {editingId ? 'Edit Payroll Record' : 'Add Payroll Record'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="user_id">Employee</Label>
                      <select
                        id="user_id"
                        value={formData.user_id}
                        onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                        className="dayflow-input"
                        required
                        disabled={!!editingId}
                      >
                        <option value="">Select employee</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.first_name} {emp.last_name} ({emp.email})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="month">Month</Label>
                        <select
                          id="month"
                          value={formData.month}
                          onChange={(e) =>
                            setFormData({ ...formData, month: parseInt(e.target.value) })
                          }
                          className="dayflow-input"
                        >
                          {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {getMonthName(i + 1)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="year">Year</Label>
                        <Input
                          id="year"
                          type="number"
                          value={formData.year}
                          onChange={(e) =>
                            setFormData({ ...formData, year: parseInt(e.target.value) })
                          }
                          className="dayflow-input"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="basic_salary">Basic Salary</Label>
                      <Input
                        id="basic_salary"
                        type="number"
                        step="0.01"
                        value={formData.basic_salary}
                        onChange={(e) =>
                          setFormData({ ...formData, basic_salary: e.target.value })
                        }
                        placeholder="0.00"
                        className="dayflow-input"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="allowances">Allowances</Label>
                        <Input
                          id="allowances"
                          type="number"
                          step="0.01"
                          value={formData.allowances}
                          onChange={(e) =>
                            setFormData({ ...formData, allowances: e.target.value })
                          }
                          placeholder="0.00"
                          className="dayflow-input"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="deductions">Deductions</Label>
                        <Input
                          id="deductions"
                          type="number"
                          step="0.01"
                          value={formData.deductions}
                          onChange={(e) =>
                            setFormData({ ...formData, deductions: e.target.value })
                          }
                          placeholder="0.00"
                          className="dayflow-input"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <select
                        id="status"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="dayflow-input"
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                      </select>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setDialogOpen(false);
                          resetForm();
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1 dayflow-btn-primary"
                        disabled={submitting}
                      >
                        {submitting ? 'Saving...' : editingId ? 'Update' : 'Create'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <DollarSign className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatCurrency(totalPaid)}</p>
                <p className="text-sm text-muted-foreground">Total Paid</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <TrendingUp className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingPayments}</p>
                <p className="text-sm text-muted-foreground">Pending Payments</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{payroll.length}</p>
                <p className="text-sm text-muted-foreground">Total Records</p>
              </div>
            </div>
          </div>
        </div>

        {/* Payroll Table */}
        <div className="dayflow-card overflow-hidden">
          <h2 className="text-lg font-display font-semibold mb-4">Payroll Records</h2>
          <div className="overflow-x-auto">
            <table className="dayflow-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Period</th>
                  <th>Basic Salary</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                      </div>
                    </td>
                  </tr>
                ) : filteredPayroll.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-muted-foreground">
                      No payroll records found
                    </td>
                  </tr>
                ) : (
                  filteredPayroll.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="dayflow-avatar">
                            {record.profiles?.first_name?.[0]}
                            {record.profiles?.last_name?.[0]}
                          </div>
                          <div>
                            <p className="font-medium">
                              {record.profiles?.first_name} {record.profiles?.last_name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {record.profiles?.department || 'No department'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className="font-medium">
                          {getMonthName(record.month)} {record.year}
                        </p>
                      </td>
                      <td>{formatCurrency(record.basic_salary)}</td>
                      <td className="text-success">
                        +{formatCurrency(record.allowances || 0)}
                      </td>
                      <td className="text-destructive">
                        -{formatCurrency(record.deductions || 0)}
                      </td>
                      <td>
                        <p className="font-semibold">{formatCurrency(record.net_salary)}</p>
                      </td>
                      <td>{getStatusBadge(record.status)}</td>
                      {isAdmin && (
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(record)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PayrollManagement;
