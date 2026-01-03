import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isToday } from 'date-fns';

interface AttendanceRecord {
  id: string;
  user_id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: 'present' | 'absent' | 'late' | 'half_day' | 'on_leave';
  notes: string | null;
}

const Attendance: React.FC = () => {
  const { user, role } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const isAdminOrHR = role === 'admin' || role === 'hr_officer';
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    fetchAttendance();
  }, [currentMonth, user]);

  const fetchAttendance = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd');

      const result = await api.getAttendance(start, end);

      if (result.error) {
        throw new Error(result.error);
      }

      const data = result.data?.attendance || [];
      setAttendance(data as AttendanceRecord[]);

      // Check today's attendance
      const todayRecord = data.find((record: AttendanceRecord) => record.date === today);
      setTodayAttendance(todayRecord || null);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!user) return;
    setCheckingIn(true);

    try {
      const result = await api.checkIn();
      if (result.error) {
        throw new Error(result.error);
      }
      if (result.data) {
        setTodayAttendance(result.data.attendance as AttendanceRecord);
        fetchAttendance();
      }
    } catch (error) {
      console.error('Error checking in:', error);
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    if (!user || !todayAttendance) return;
    setCheckingOut(true);

    try {
      const result = await api.checkOut();
      if (result.error) {
        throw new Error(result.error);
      }
      if (result.data) {
        setTodayAttendance(result.data.attendance as AttendanceRecord);
        fetchAttendance();
      }
    } catch (error) {
      console.error('Error checking out:', error);
    } finally {
      setCheckingOut(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'absent':
        return <XCircle className="w-5 h-5 text-destructive" />;
      case 'late':
        return <AlertCircle className="w-5 h-5 text-warning" />;
      case 'half_day':
        return <Clock className="w-5 h-5 text-info" />;
      case 'on_leave':
        return <Calendar className="w-5 h-5 text-muted-foreground" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <span className="dayflow-badge-success">Present</span>;
      case 'absent':
        return <span className="dayflow-badge-destructive">Absent</span>;
      case 'late':
        return <span className="dayflow-badge-warning">Late</span>;
      case 'half_day':
        return <span className="dayflow-badge-info">Half Day</span>;
      case 'on_leave':
        return <span className="dayflow-badge-muted">On Leave</span>;
      default:
        return null;
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const getAttendanceForDay = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return attendance.find((a) => a.date === dateStr);
  };

  // Calculate stats
  const presentDays = attendance.filter((a) => a.status === 'present').length;
  const absentDays = attendance.filter((a) => a.status === 'absent').length;
  const lateDays = attendance.filter((a) => a.status === 'late').length;
  const leaveDays = attendance.filter((a) => a.status === 'on_leave').length;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Attendance</h1>
            <p className="text-muted-foreground mt-1">Track your daily attendance and working hours</p>
          </div>

          {/* Quick Check-in/out */}
          {!isAdminOrHR && (
            <div className="flex gap-3">
              {!todayAttendance ? (
                <Button
                  onClick={handleCheckIn}
                  className="dayflow-btn-primary"
                  disabled={checkingIn}
                >
                  <Clock className="w-5 h-5 mr-2" />
                  {checkingIn ? 'Checking in...' : 'Check In'}
                </Button>
              ) : !todayAttendance.check_out ? (
                <Button
                  onClick={handleCheckOut}
                  className="dayflow-btn-secondary"
                  disabled={checkingOut}
                >
                  <Clock className="w-5 h-5 mr-2" />
                  {checkingOut ? 'Checking out...' : 'Check Out'}
                </Button>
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{presentDays}</p>
                <p className="text-sm text-muted-foreground">Present</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{absentDays}</p>
                <p className="text-sm text-muted-foreground">Absent</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <AlertCircle className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{lateDays}</p>
                <p className="text-sm text-muted-foreground">Late</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Calendar className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{leaveDays}</p>
                <p className="text-sm text-muted-foreground">On Leave</p>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar View */}
        <div className="dayflow-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-display font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
            {/* Empty cells for days before the first of the month */}
            {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="p-2" />
            ))}
            {days.map((day) => {
              const record = getAttendanceForDay(day);
              const isCurrentDay = isToday(day);
              return (
                <div
                  key={day.toISOString()}
                  className={`p-2 rounded-lg text-center transition-colors ${
                    isCurrentDay
                      ? 'bg-primary/10 ring-2 ring-primary'
                      : record
                      ? 'bg-muted/50'
                      : ''
                  }`}
                >
                  <p
                    className={`text-sm font-medium ${
                      isCurrentDay ? 'text-primary' : ''
                    }`}
                  >
                    {format(day, 'd')}
                  </p>
                  {record && (
                    <div className="mt-1 flex justify-center">
                      {getStatusIcon(record.status)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Attendance Table */}
        <div className="dayflow-card overflow-hidden">
          <h2 className="text-lg font-display font-semibold mb-4">Attendance History</h2>
          <div className="overflow-x-auto">
            <table className="dayflow-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                      </div>
                    </td>
                  </tr>
                ) : attendance.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-muted-foreground">
                      No attendance records found
                    </td>
                  </tr>
                ) : (
                  attendance.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <p className="font-medium">{format(new Date(record.date), 'EEE, MMM d')}</p>
                      </td>
                      <td>
                        {record.check_in
                          ? format(new Date(record.check_in), 'hh:mm a')
                          : '-'}
                      </td>
                      <td>
                        {record.check_out
                          ? format(new Date(record.check_out), 'hh:mm a')
                          : '-'}
                      </td>
                      <td>{getStatusBadge(record.status)}</td>
                      <td className="text-muted-foreground">{record.notes || '-'}</td>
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

export default Attendance;
