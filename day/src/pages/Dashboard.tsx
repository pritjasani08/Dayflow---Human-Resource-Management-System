import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import {
  Users,
  Clock,
  CalendarDays,
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  Bell
} from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: string;
  trendUp?: boolean;
  color: 'primary' | 'success' | 'warning' | 'info' | 'accent';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, trendUp, color }) => {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    info: 'bg-info/10 text-info',
    accent: 'bg-accent/10 text-accent',
  };

  return (
    <div className="dayflow-stat-card animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-display font-bold mt-2">{value}</p>
          {trend && (
            <p className={`text-sm mt-2 ${trendUp ? 'text-success' : 'text-destructive'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const { profile, role, user } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    approvedLeaves: 0,
  });
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [recentLeaves, setRecentLeaves] = useState<any[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const isAdminOrHR = role === 'admin' || role === 'hr_officer';
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch announcements
        const announcementsResult = await api.getAnnouncements(true);
        if (announcementsResult.data) {
          setAnnouncements(announcementsResult.data.announcements.slice(0, 3));
        }

        // Fetch upcoming holidays
        const holidaysResult = await api.getHolidays(true);
        if (holidaysResult.data) {
          setHolidays(holidaysResult.data.holidays.slice(0, 5));
        }

        if (isAdminOrHR) {
          // Admin stats
          const usersResult = await api.getAllUsers();
          const employeeCount = usersResult.data?.users?.length || 0;

          const attendanceResult = await api.getAllAttendance(today);
          const presentCount = attendanceResult.data?.attendance?.filter((a: any) => a.status === 'present').length || 0;

          const leavesResult = await api.getLeaves('pending');
          const pendingCount = leavesResult.data?.leaves?.length || 0;

          const approvedLeavesResult = await api.getLeaves('approved');
          const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');
          const monthEnd = format(endOfMonth(new Date()), 'yyyy-MM-dd');
          const approvedCount = approvedLeavesResult.data?.leaves?.filter((l: any) => {
            const created = new Date(l.created_at).toISOString().split('T')[0];
            return created >= monthStart && created <= monthEnd;
          }).length || 0;

          setStats({
            totalEmployees: employeeCount,
            presentToday: presentCount,
            pendingLeaves: pendingCount,
            approvedLeaves: approvedCount,
          });

          // Fetch recent leave requests
          const allLeavesResult = await api.getLeaves();
          if (allLeavesResult.data) {
            setRecentLeaves(allLeavesResult.data.leaves.slice(0, 5));
          }
        } else {
          // Employee data
          const attendanceResult = await api.getAttendance(today, today);
          if (attendanceResult.data && attendanceResult.data.attendance.length > 0) {
            setTodayAttendance(attendanceResult.data.attendance[0]);
          }

          // Fetch employee's leave requests
          const leavesResult = await api.getMyLeaves();
          if (leavesResult.data) {
            setRecentLeaves(leavesResult.data.leaves.slice(0, 5));
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, isAdminOrHR, today]);

  const handleCheckIn = async () => {
    if (!user) return;

    try {
      const result = await api.checkIn();
      if (!result.error && result.data) {
        setTodayAttendance(result.data.attendance);
      }
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleCheckOut = async () => {
    if (!user || !todayAttendance) return;

    try {
      const result = await api.checkOut();
      if (!result.error && result.data) {
        setTodayAttendance(result.data.attendance);
      }
    } catch (error) {
      console.error('Error checking out:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="dayflow-badge-success">Approved</span>;
      case 'rejected':
        return <span className="dayflow-badge-destructive">Rejected</span>;
      default:
        return <span className="dayflow-badge-warning">Pending</span>;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">
              Welcome back, {profile?.first_name}! 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>

          {/* Quick Check-in/out for employees */}
          {!isAdminOrHR && (
            <div className="flex gap-3">
              {!todayAttendance ? (
                <button onClick={handleCheckIn} className="dayflow-btn-primary">
                  <Clock className="w-5 h-5" />
                  Check In
                </button>
              ) : !todayAttendance.check_out ? (
                <button onClick={handleCheckOut} className="dayflow-btn-secondary">
                  <Clock className="w-5 h-5" />
                  Check Out
                </button>
              ) : (
                <div className="dayflow-badge-success flex items-center gap-2 px-4 py-2">
                  <CheckCircle className="w-4 h-4" />
                  Day Complete
                </div>
              )}
            </div>
          )}
        </div>

        {/* Stats Cards */}
        {isAdminOrHR ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
            <StatCard
              title="Total Employees"
              value={stats.totalEmployees}
              icon={Users}
              color="primary"
            />
            <StatCard
              title="Present Today"
              value={stats.presentToday}
              icon={CheckCircle}
              color="success"
            />
            <StatCard
              title="Pending Leaves"
              value={stats.pendingLeaves}
              icon={AlertCircle}
              color="warning"
            />
            <StatCard
              title="Approved This Month"
              value={stats.approvedLeaves}
              icon={CalendarDays}
              color="info"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
            <StatCard
              title="Today's Status"
              value={todayAttendance ? 'Present' : 'Not Checked In'}
              icon={Clock}
              color={todayAttendance ? 'success' : 'warning'}
            />
            <StatCard
              title="Pending Leaves"
              value={recentLeaves.filter((l) => l.status === 'pending').length}
              icon={AlertCircle}
              color="warning"
            />
            <StatCard
              title="Approved Leaves"
              value={recentLeaves.filter((l) => l.status === 'approved').length}
              icon={CheckCircle}
              color="success"
            />
            <StatCard
              title="Upcoming Holidays"
              value={holidays.length}
              icon={Calendar}
              color="info"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Recent Leave Requests */}
          <div className="lg:col-span-2 dayflow-card animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-display font-semibold">
                {isAdminOrHR ? 'Recent Leave Requests' : 'My Leave Requests'}
              </h2>
              <a href="/leave" className="text-sm text-primary hover:underline">
                View all
              </a>
            </div>
            <div className="space-y-4">
              {recentLeaves.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No leave requests found</p>
              ) : (
                recentLeaves.map((leave) => (
                  <div
                    key={leave.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="dayflow-avatar">
                        {isAdminOrHR && leave.user?.profile
                          ? `${leave.user.profile.first_name?.[0] || ''}${leave.user.profile.last_name?.[0] || ''}`
                          : profile?.first_name?.[0] || 'U'}
                      </div>
                      <div>
                        {isAdminOrHR && leave.user?.profile && (
                          <p className="font-medium">
                            {leave.user.profile.first_name} {leave.user.profile.last_name}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(leave.start_date), 'MMM d')} -{' '}
                          {format(new Date(leave.end_date), 'MMM d, yyyy')}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">{leave.leave_type} Leave</p>
                      </div>
                    </div>
                    {getStatusBadge(leave.status)}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sidebar - Announcements & Holidays */}
          <div className="space-y-6 animate-slide-in-right">
            {/* Announcements */}
            <div className="dayflow-card animate-scale-in">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-display font-semibold">Announcements</h2>
              </div>
              <div className="space-y-3">
                {announcements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No announcements</p>
                ) : (
                  announcements.map((announcement) => (
                    <div key={announcement.id} className="p-3 rounded-lg bg-muted/50">
                      <p className="font-medium text-sm">{announcement.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {announcement.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Holidays */}
            <div className="dayflow-card animate-scale-in" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-display font-semibold">Upcoming Holidays</h2>
              </div>
              <div className="space-y-3">
                {holidays.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No upcoming holidays</p>
                ) : (
                  holidays.map((holiday) => (
                    <div
                      key={holiday.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div>
                        <p className="font-medium text-sm">{holiday.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(holiday.date), 'EEEE, MMM d')}
                        </p>
                      </div>
                      {holiday.is_optional && (
                        <span className="dayflow-badge-muted text-xs">Optional</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
