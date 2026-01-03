import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { DollarSign, TrendingUp, Calendar, Download, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

interface PayrollRecord {
  id: string;
  month: number;
  year: number;
  basic_salary: number;
  allowances: number | null;
  deductions: number | null;
  net_salary: number;
  status: string;
  paid_at: string | null;
}

const Payroll: React.FC = () => {
  const { user } = useAuth();
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayroll();
  }, [user]);

  const fetchPayroll = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const result = await api.getPayroll();
      if (result.error) {
        throw new Error(result.error);
      }
      setPayroll((result.data?.payroll as PayrollRecord[]) || []);
    } catch (error) {
      console.error('Error fetching payroll:', error);
    } finally {
      setLoading(false);
    }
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

  // Calculate totals for the current year
  const currentYear = new Date().getFullYear();
  const yearPayroll = payroll.filter((p) => p.year === currentYear);
  const totalEarnings = yearPayroll.reduce((sum, p) => sum + p.net_salary, 0);
  const avgSalary = yearPayroll.length > 0 ? totalEarnings / yearPayroll.length : 0;
  const latestPayroll = payroll[0];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">Payroll</h1>
          <p className="text-muted-foreground mt-1">View your salary details and payment history</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Latest Salary</p>
                <p className="text-2xl font-bold mt-1">
                  {latestPayroll ? formatCurrency(latestPayroll.net_salary) : '-'}
                </p>
                {latestPayroll && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {getMonthName(latestPayroll.month)} {latestPayroll.year}
                  </p>
                )}
              </div>
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
          </div>

          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">YTD Earnings</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(totalEarnings)}</p>
                <p className="text-xs text-muted-foreground mt-1">{currentYear}</p>
              </div>
              <div className="p-2 rounded-lg bg-success/10">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
            </div>
          </div>

          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Salary</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(avgSalary)}</p>
                <p className="text-xs text-muted-foreground mt-1">This year</p>
              </div>
              <div className="p-2 rounded-lg bg-info/10">
                <Calendar className="w-5 h-5 text-info" />
              </div>
            </div>
          </div>

          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pay Slips</p>
                <p className="text-2xl font-bold mt-1">{payroll.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Total records</p>
              </div>
              <div className="p-2 rounded-lg bg-accent/10">
                <FileText className="w-5 h-5 text-accent" />
              </div>
            </div>
          </div>
        </div>

        {/* Payroll Table */}
        <div className="dayflow-card overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display font-semibold">Payment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="dayflow-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Basic Salary</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                  <th>Paid On</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                      </div>
                    </td>
                  </tr>
                ) : payroll.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-muted-foreground">
                      No payroll records found
                    </td>
                  </tr>
                ) : (
                  payroll.map((record) => (
                    <tr key={record.id}>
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
                      <td className="text-muted-foreground">
                        {record.paid_at
                          ? format(new Date(record.paid_at), 'MMM d, yyyy')
                          : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Card */}
        <div className="dayflow-card bg-muted/50">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-info/10">
              <FileText className="w-6 h-6 text-info" />
            </div>
            <div>
              <h3 className="font-semibold">Need help with your payroll?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                If you have any questions about your salary or deductions, please contact the HR
                department or your manager. Payroll information shown here is read-only and
                managed by the admin.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Payroll;
