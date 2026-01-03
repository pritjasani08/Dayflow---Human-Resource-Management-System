import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

interface LeaveRequest {
  id: string;
  user_id: string;
  leave_type: 'paid' | 'sick' | 'unpaid' | 'casual';
  start_date: string;
  end_date: string;
  reason: string | null;
  status: 'pending' | 'approved' | 'rejected';
  admin_remarks: string | null;
  created_at: string;
}

interface LeaveBalance {
  id: string;
  leave_type: 'paid' | 'sick' | 'unpaid' | 'casual';
  total_days: number;
  used_days: number;
  year: number;
}

const Leave: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    leave_type: 'paid' as 'paid' | 'sick' | 'unpaid' | 'casual',
    start_date: '',
    end_date: '',
    reason: '',
  });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Fetch leave requests
      const leavesResult = await api.getMyLeaves();
      if (leavesResult.error) {
        throw new Error(leavesResult.error);
      }
      setLeaves((leavesResult.data?.leaves as LeaveRequest[]) || []);

      // Leave balances - calculate from leave requests for now
      // TODO: Add leave_balance table to backend if needed
      const currentYear = new Date().getFullYear();
      const approvedLeaves = (leavesResult.data?.leaves || []).filter(
        (l: any) => l.status === 'approved' && new Date(l.start_date).getFullYear() === currentYear
      );
      
      // Calculate balances from approved leaves
      const balanceMap: Record<string, { total: number; used: number }> = {
        paid: { total: 20, used: 0 },
        sick: { total: 10, used: 0 },
        casual: { total: 10, used: 0 },
        unpaid: { total: 0, used: 0 },
      };

      approvedLeaves.forEach((leave: any) => {
        const days = differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1;
        if (balanceMap[leave.leave_type]) {
          balanceMap[leave.leave_type].used += days;
        }
      });

      setBalances(
        Object.entries(balanceMap).map(([type, data]) => ({
          id: type,
          leave_type: type as any,
          total_days: data.total,
          used_days: data.used,
          year: currentYear,
        }))
      );
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.start_date || !formData.end_date) {
      toast({
        title: 'Error',
        description: 'Please select start and end dates',
        variant: 'destructive',
      });
      return;
    }

    if (new Date(formData.end_date) < new Date(formData.start_date)) {
      toast({
        title: 'Error',
        description: 'End date must be after start date',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);

    try {
      const result = await api.createLeave({
        leave_type: formData.leave_type,
        start_date: formData.start_date,
        end_date: formData.end_date,
        reason: formData.reason || undefined,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      toast({
        title: 'Success',
        description: 'Leave request submitted successfully',
      });
      setDialogOpen(false);
      setFormData({
        leave_type: 'paid',
        start_date: '',
        end_date: '',
        reason: '',
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit leave request',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="dayflow-badge-success flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="dayflow-badge-destructive flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="dayflow-badge-warning flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        );
    }
  };

  const getLeaveTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      paid: 'Paid Leave',
      sick: 'Sick Leave',
      unpaid: 'Unpaid Leave',
      casual: 'Casual Leave',
    };
    return labels[type] || type;
  };

  const getBalanceColor = (used: number, total: number) => {
    const percentage = (used / total) * 100;
    if (percentage >= 80) return 'bg-destructive';
    if (percentage >= 50) return 'bg-warning';
    return 'bg-success';
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Time Off</h1>
            <p className="text-muted-foreground mt-1">
              Request and manage your leaves and time off
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="dayflow-btn-primary">
                <Plus className="w-5 h-5 mr-2" />
                Request Time Off
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-display">Request Time Off</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="leave_type">Leave Type</Label>
                  <select
                    id="leave_type"
                    value={formData.leave_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        leave_type: e.target.value as 'paid' | 'sick' | 'unpaid' | 'casual',
                      })
                    }
                    className="dayflow-input"
                  >
                    <option value="paid">Paid Leave</option>
                    <option value="sick">Sick Leave</option>
                    <option value="casual">Casual Leave</option>
                    <option value="unpaid">Unpaid Leave</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={formData.start_date}
                      onChange={(e) =>
                        setFormData({ ...formData, start_date: e.target.value })
                      }
                      className="dayflow-input"
                      min={format(new Date(), 'yyyy-MM-dd')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={(e) =>
                        setFormData({ ...formData, end_date: e.target.value })
                      }
                      className="dayflow-input"
                      min={formData.start_date || format(new Date(), 'yyyy-MM-dd')}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason</Label>
                  <Textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Enter reason for leave"
                    className="dayflow-input min-h-[100px]"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 dayflow-btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Request'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Leave Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {balances.map((balance) => (
            <div key={balance.id} className="dayflow-stat-card">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">
                    {getLeaveTypeLabel(balance.leave_type)}
                  </p>
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                </div>
                <p className="text-2xl font-bold">
                  {balance.total_days - balance.used_days}{' '}
                  <span className="text-sm font-normal text-muted-foreground">/ {balance.total_days} days</span>
                </p>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${getBalanceColor(
                      balance.used_days,
                      balance.total_days
                    )}`}
                    style={{
                      width: `${(balance.used_days / balance.total_days) * 100}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {balance.used_days} days used
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Leave Requests Table */}
        <div className="dayflow-card overflow-hidden">
          <h2 className="text-lg font-display font-semibold mb-4">Leave Requests</h2>
          <div className="overflow-x-auto">
            <table className="dayflow-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Duration</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                      </div>
                    </td>
                  </tr>
                ) : leaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted-foreground">
                      No leave requests found
                    </td>
                  </tr>
                ) : (
                  leaves.map((leave) => (
                    <tr key={leave.id}>
                      <td>
                        <span className="font-medium capitalize">
                          {getLeaveTypeLabel(leave.leave_type)}
                        </span>
                      </td>
                      <td>
                        <p className="text-sm">
                          {format(new Date(leave.start_date), 'MMM d')} -{' '}
                          {format(new Date(leave.end_date), 'MMM d, yyyy')}
                        </p>
                      </td>
                      <td>
                        {differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) +
                          1}{' '}
                        days
                      </td>
                      <td className="max-w-xs truncate">{leave.reason || '-'}</td>
                      <td>{getStatusBadge(leave.status)}</td>
                      <td className="max-w-xs truncate text-muted-foreground">
                        {leave.admin_remarks || '-'}
                      </td>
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

export default Leave;
