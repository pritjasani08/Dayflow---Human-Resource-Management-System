import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Users, Calendar, TrendingUp, Clock, BarChart3 } from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

const COLORS = ['hsl(173, 58%, 39%)', 'hsl(25, 95%, 53%)', 'hsl(217, 91%, 60%)', 'hsl(142, 71%, 45%)'];

const Reports: React.FC = () => {
  const { role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalLeaveRequests: 0,
    approvedLeaves: 0,
    avgAttendance: 0,
  });
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [leaveTypeData, setLeaveTypeData] = useState<any[]>([]);
  const [departmentData, setDepartmentData] = useState<any[]>([]);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      // Fetch total employees
      const usersResult = await api.getAllUsers();
      const employeeCount = usersResult.data?.users?.length || 0;

      // Fetch leave request stats
      const leavesResult = await api.getLeaves();
      const leaveData = leavesResult.data?.leaves || [];

      const totalLeaves = leaveData.length;
      const approvedLeaves = leaveData.filter((l: any) => l.status === 'approved').length;

      // Leave type distribution
      const leaveTypes = leaveData.reduce((acc: any, leave: any) => {
        acc[leave.leave_type] = (acc[leave.leave_type] || 0) + 1;
        return acc;
      }, {});

      const leaveTypeChartData = Object.entries(leaveTypes || {}).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }));

      // Fetch attendance data for the last 6 months
      const monthlyAttendance = [];
      for (let i = 5; i >= 0; i--) {
        const monthDate = subMonths(new Date(), i);
        const start = format(startOfMonth(monthDate), 'yyyy-MM-dd');
        const end = format(endOfMonth(monthDate), 'yyyy-MM-dd');

        const attendanceResult = await api.getAllAttendance();
        const allAttendance = attendanceResult.data?.attendance || [];
        const monthAttendance = allAttendance.filter((a: any) => {
          const date = a.date.split('T')[0];
          return date >= start && date <= end;
        });
        const presentCount = monthAttendance.filter((a: any) => a.status === 'present').length;
        const totalCount = monthAttendance.length;

        monthlyAttendance.push({
          month: format(monthDate, 'MMM'),
          present: presentCount,
          total: totalCount,
          rate: totalCount ? Math.round((presentCount / totalCount) * 100) : 0,
        });
      }

      // Fetch department distribution
      const usersData = usersResult.data?.users || [];
      const departments = usersData.reduce((acc: any, user: any) => {
        const dept = user.department || 'Unassigned';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {});

      const departmentChartData = Object.entries(departments || {}).map(([name, value]) => ({
        name,
        employees: value,
      }));

      setStats({
        totalEmployees: employeeCount || 0,
        totalLeaveRequests: totalLeaves,
        approvedLeaves,
        avgAttendance:
          monthlyAttendance.reduce((sum, m) => sum + m.rate, 0) / monthlyAttendance.length || 0,
      });
      setAttendanceData(monthlyAttendance);
      setLeaveTypeData(leaveTypeChartData);
      setDepartmentData(departmentChartData);
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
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
        {/* Header */}
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Overview of HR metrics and organizational insights
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
                <p className="text-3xl font-display font-bold mt-2">{stats.totalEmployees}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Leave Requests</p>
                <p className="text-3xl font-display font-bold mt-2">{stats.totalLeaveRequests}</p>
              </div>
              <div className="p-3 rounded-xl bg-accent/10">
                <Calendar className="w-6 h-6 text-accent" />
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Approved Leaves</p>
                <p className="text-3xl font-display font-bold mt-2">{stats.approvedLeaves}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Attendance</p>
                <p className="text-3xl font-display font-bold mt-2">
                  {Math.round(stats.avgAttendance)}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Clock className="w-6 h-6 text-info" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance Trend */}
          <div className="dayflow-card">
            <h2 className="text-lg font-display font-semibold mb-6">Attendance Trend</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.5rem',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="present"
                    stroke="hsl(173, 58%, 39%)"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(173, 58%, 39%)' }}
                    name="Present"
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ fill: 'hsl(var(--muted-foreground))' }}
                    name="Total Records"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Leave Type Distribution */}
          <div className="dayflow-card">
            <h2 className="text-lg font-display font-semibold mb-6">Leave Type Distribution</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leaveTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {leaveTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.5rem',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Department Distribution */}
        <div className="dayflow-card">
          <h2 className="text-lg font-display font-semibold mb-6">Employees by Department</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem',
                  }}
                />
                <Bar dataKey="employees" fill="hsl(173, 58%, 39%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
