import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Clock, Calendar, Filter, Search, User } from 'lucide-react';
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
  profiles?: {
    first_name: string;
    last_name: string;
    email: string;
    department: string | null;
  };
}

const LeaveManagement: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adminRemarks, setAdminRemarks] = useState('');
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const result = await api.getLeaves();
      if (result.error) {
        throw new Error(result.error);
      }
      
      const leavesData = result.data?.leaves || [];
      
      // Fetch users to get profile data
      const usersResult = await api.getAllUsers();
      const usersData = usersResult.data?.users || [];
      const usersMap = new Map(usersData.map((u: any) => [u.id, u]));
      
      const leavesWithProfiles = leavesData.map((leave: any) => ({
        ...leave,
        profiles: usersMap.get(leave.user_id),
      }));
      
      setLeaves(leavesWithProfiles as LeaveRequest[]);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: 'approved' | 'rejected') => {
    if (!selectedLeave || !user) return;
    setProcessing(true);

    try {
      const result = await api.updateLeaveStatus(selectedLeave.id, action);
      if (result.error) {
        throw new Error(result.error);
      }

      // Leave balance update is handled by backend

      toast({
        title: 'Success',
        description: `Leave request ${action}`,
      });
      setDialogOpen(false);
      setAdminRemarks('');
      fetchLeaves();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || `Failed to ${action} leave request`,
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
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

  const filteredLeaves = leaves.filter((leave) => {
    const matchesStatus = activeTab === 'all' || leave.status === activeTab;
    const matchesSearch =
      !searchTerm ||
      leave.profiles?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.profiles?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const pendingCount = leaves.filter((l) => l.status === 'pending').length;
  const approvedCount = leaves.filter((l) => l.status === 'approved').length;
  const rejectedCount = leaves.filter((l) => l.status === 'rejected').length;

  const openReviewDialog = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setAdminRemarks(leave.admin_remarks || '');
    setDialogOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Leave Management</h1>
            <p className="text-muted-foreground mt-1">Review and manage employee leave requests</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64 dayflow-input"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Clock className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pending Requests</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{approvedCount}</p>
                <p className="text-sm text-muted-foreground">Approved</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{rejectedCount}</p>
                <p className="text-sm text-muted-foreground">Rejected</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="pending">
              Pending{' '}
              {pendingCount > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-warning/20 text-warning rounded-full text-xs">
                  {pendingCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            <div className="dayflow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="dayflow-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Type</th>
                      <th>Duration</th>
                      <th>Days</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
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
                    ) : filteredLeaves.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-muted-foreground">
                          No leave requests found
                        </td>
                      </tr>
                    ) : (
                      filteredLeaves.map((leave) => (
                        <tr key={leave.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="dayflow-avatar">
                                {leave.profiles?.first_name?.[0]}
                                {leave.profiles?.last_name?.[0]}
                              </div>
                              <div>
                                <p className="font-medium">
                                  {leave.profiles?.first_name} {leave.profiles?.last_name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {leave.profiles?.department || 'No department'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="font-medium capitalize">
                              {getLeaveTypeLabel(leave.leave_type)}
                            </span>
                          </td>
                          <td>
                            <p className="text-sm">
                              {format(new Date(leave.start_date), 'MMM d')} -{' '}
                              {format(new Date(leave.end_date), 'MMM d')}
                            </p>
                          </td>
                          <td>
                            {differenceInDays(
                              new Date(leave.end_date),
                              new Date(leave.start_date)
                            ) + 1}{' '}
                            days
                          </td>
                          <td className="max-w-xs truncate">{leave.reason || '-'}</td>
                          <td>{getStatusBadge(leave.status)}</td>
                          <td>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openReviewDialog(leave)}
                            >
                              {leave.status === 'pending' ? 'Review' : 'View'}
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Review Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display">
                {selectedLeave?.status === 'pending' ? 'Review Leave Request' : 'Leave Details'}
              </DialogTitle>
            </DialogHeader>
            {selectedLeave && (
              <div className="space-y-6 mt-4">
                <div className="flex items-center gap-4">
                  <div className="dayflow-avatar-lg">
                    {selectedLeave.profiles?.first_name?.[0]}
                    {selectedLeave.profiles?.last_name?.[0]}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">
                      {selectedLeave.profiles?.first_name} {selectedLeave.profiles?.last_name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedLeave.profiles?.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Leave Type</p>
                    <p className="font-medium">{getLeaveTypeLabel(selectedLeave.leave_type)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">
                      {differenceInDays(
                        new Date(selectedLeave.end_date),
                        new Date(selectedLeave.start_date)
                      ) + 1}{' '}
                      days
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Start Date</p>
                    <p className="font-medium">
                      {format(new Date(selectedLeave.start_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">End Date</p>
                    <p className="font-medium">
                      {format(new Date(selectedLeave.end_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="col-span-2 space-y-1">
                    <p className="text-sm text-muted-foreground">Reason</p>
                    <p className="font-medium">{selectedLeave.reason || 'No reason provided'}</p>
                  </div>
                  <div className="col-span-2 space-y-1">
                    <p className="text-sm text-muted-foreground">Status</p>
                    {getStatusBadge(selectedLeave.status)}
                  </div>
                </div>

                {selectedLeave.status === 'pending' ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Admin Remarks (Optional)</label>
                      <Textarea
                        value={adminRemarks}
                        onChange={(e) => setAdminRemarks(e.target.value)}
                        placeholder="Add remarks for this leave request..."
                        className="dayflow-input"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
                        onClick={() => handleAction('rejected')}
                        disabled={processing}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
                        onClick={() => handleAction('approved')}
                        disabled={processing}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    {selectedLeave.admin_remarks && (
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Admin Remarks</p>
                        <p className="font-medium">{selectedLeave.admin_remarks}</p>
                      </div>
                    )}
                    <Button variant="outline" onClick={() => setDialogOpen(false)} className="w-full">
                      Close
                    </Button>
                  </>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default LeaveManagement;
