import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Users, Mail, Phone, Building2, Briefcase, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Employee {
  id: string;
  employee_id: string | null;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  date_of_joining: string | null;
  avatar_url: string | null;
}

interface EmployeeRole {
  user_id: string;
  role: 'admin' | 'hr_officer' | 'employee';
}

const Employees: React.FC = () => {
  const { role } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [roles, setRoles] = useState<EmployeeRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isAdmin = role === 'admin';

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const result = await api.getAllUsers();
      if (result.error) {
        throw new Error(result.error);
      }
      const employeesData = result.data?.users || [];
      setEmployees(employeesData as Employee[]);

      // Roles are included in user data from API
      if (isAdmin && employeesData) {
        const rolesData = employeesData.map((e: any) => ({
          user_id: e.id,
          role: e.role || 'employee',
        }));
        setRoles(rolesData as EmployeeRole[]);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeRole = (userId: string) => {
    const roleRecord = roles.find((r) => r.user_id === userId);
    return roleRecord?.role || 'employee';
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <span className="dayflow-badge-destructive">Admin</span>;
      case 'hr_officer':
        return <span className="dayflow-badge-info">HR Officer</span>;
      default:
        return <span className="dayflow-badge-muted">Employee</span>;
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  const filteredEmployees = employees.filter((emp) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      emp.first_name?.toLowerCase().includes(searchLower) ||
      emp.last_name?.toLowerCase().includes(searchLower) ||
      emp.email?.toLowerCase().includes(searchLower) ||
      emp.department?.toLowerCase().includes(searchLower) ||
      emp.designation?.toLowerCase().includes(searchLower)
    );
  });

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setDialogOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Employees</h1>
            <p className="text-muted-foreground mt-1">
              Manage and view all employee information
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64 dayflow-input"
              />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{employees.length}</p>
                <p className="text-sm text-muted-foreground">Total Employees</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <Building2 className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {new Set(employees.map((e) => e.department).filter(Boolean)).size}
                </p>
                <p className="text-sm text-muted-foreground">Departments</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Briefcase className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {new Set(employees.map((e) => e.designation).filter(Boolean)).size}
                </p>
                <p className="text-sm text-muted-foreground">Positions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Employee Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No employees found
            </div>
          ) : (
            filteredEmployees.map((employee) => (
              <div
                key={employee.id}
                className="dayflow-card-hover cursor-pointer"
                onClick={() => handleViewEmployee(employee)}
              >
                <div className="flex items-start gap-4">
                  <div className="dayflow-avatar-lg flex-shrink-0">
                    {getInitials(employee.first_name, employee.last_name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold truncate">
                          {employee.first_name} {employee.last_name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {employee.designation || 'Employee'}
                        </p>
                      </div>
                      {isAdmin && getRoleBadge(getEmployeeRole(employee.id))}
                    </div>
                    <div className="mt-3 space-y-1">
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Mail className="w-3 h-3" />
                        <span className="truncate">{employee.email}</span>
                      </p>
                      {employee.department && (
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <Building2 className="w-3 h-3" />
                          {employee.department}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Employee Detail Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display">Employee Details</DialogTitle>
            </DialogHeader>
            {selectedEmployee && (
              <div className="space-y-6 mt-4">
                <div className="flex items-center gap-4">
                  <div className="dayflow-avatar-lg">
                    {getInitials(selectedEmployee.first_name, selectedEmployee.last_name)}
                  </div>
                  <div>
                    <h3 className="text-xl font-display font-semibold">
                      {selectedEmployee.first_name} {selectedEmployee.last_name}
                    </h3>
                    <p className="text-muted-foreground">
                      {selectedEmployee.designation || 'Employee'}
                    </p>
                    {isAdmin && (
                      <div className="mt-2">
                        {getRoleBadge(getEmployeeRole(selectedEmployee.id))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Employee ID</p>
                    <p className="font-medium">{selectedEmployee.employee_id || 'Not assigned'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium truncate">{selectedEmployee.email}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{selectedEmployee.phone || 'Not provided'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Department</p>
                    <p className="font-medium">{selectedEmployee.department || 'Not assigned'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Position</p>
                    <p className="font-medium">{selectedEmployee.designation || 'Not assigned'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Date of Joining</p>
                    <p className="font-medium">
                      {selectedEmployee.date_of_joining
                        ? format(new Date(selectedEmployee.date_of_joining), 'MMM d, yyyy')
                        : 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Employees;
