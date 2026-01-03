import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Calendar, Trash2, Edit2, Sun, PartyPopper } from 'lucide-react';
import { format } from 'date-fns';

interface Holiday {
  id: string;
  name: string;
  date: string;
  description: string | null;
  is_optional: boolean;
}

const Holidays: React.FC = () => {
  const { role } = useAuth();
  const { toast } = useToast();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    description: '',
    is_optional: false,
  });

  const isAdmin = role === 'admin';

  useEffect(() => {
    fetchHolidays();
  }, []);

  const fetchHolidays = async () => {
    setLoading(true);
    try {
      const result = await api.getHolidays();
      if (result.error) {
        throw new Error(result.error);
      }
      setHolidays((result.data?.holidays as Holiday[]) || []);
    } catch (error) {
      console.error('Error fetching holidays:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingId) {
        const result = await api.updateHoliday(editingId, {
          name: formData.name,
          date: formData.date,
          description: formData.description || null,
          is_optional: formData.is_optional,
        });
        if (result.error) throw new Error(result.error);
        toast({ title: 'Success', description: 'Holiday updated successfully' });
      } else {
        const result = await api.createHoliday({
          name: formData.name,
          date: formData.date,
          description: formData.description || null,
          is_optional: formData.is_optional,
        });
        if (result.error) throw new Error(result.error);
        toast({ title: 'Success', description: 'Holiday added successfully' });
      }

      setDialogOpen(false);
      resetForm();
      fetchHolidays();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save holiday',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const result = await api.deleteHoliday(id);
      if (result.error) throw new Error(result.error);
      toast({ title: 'Success', description: 'Holiday deleted' });
      fetchHolidays();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete holiday',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (holiday: Holiday) => {
    setEditingId(holiday.id);
    setFormData({
      name: holiday.name,
      date: holiday.date,
      description: holiday.description || '',
      is_optional: holiday.is_optional,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      date: '',
      description: '',
      is_optional: false,
    });
  };

  const upcomingHolidays = holidays.filter(
    (h) => new Date(h.date) >= new Date(format(new Date(), 'yyyy-MM-dd'))
  );
  const pastHolidays = holidays.filter(
    (h) => new Date(h.date) < new Date(format(new Date(), 'yyyy-MM-dd'))
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Holidays</h1>
            <p className="text-muted-foreground mt-1">View and manage company holidays</p>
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
                  Add Holiday
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-display">
                    {editingId ? 'Edit Holiday' : 'Add Holiday'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Holiday Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Christmas"
                      className="dayflow-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="dayflow-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description"
                      className="dayflow-input"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="is_optional"
                      checked={formData.is_optional}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_optional: checked })
                      }
                    />
                    <Label htmlFor="is_optional">Optional Holiday</Label>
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
                      {submitting ? 'Saving...' : editingId ? 'Update' : 'Add'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{holidays.length}</p>
                <p className="text-sm text-muted-foreground">Total Holidays</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <PartyPopper className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingHolidays.length}</p>
                <p className="text-sm text-muted-foreground">Upcoming</p>
              </div>
            </div>
          </div>
          <div className="dayflow-stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Sun className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {holidays.filter((h) => h.is_optional).length}
                </p>
                <p className="text-sm text-muted-foreground">Optional</p>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Holidays */}
        <div className="dayflow-card">
          <h2 className="text-lg font-display font-semibold mb-4">Upcoming Holidays</h2>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : upcomingHolidays.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No upcoming holidays</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingHolidays.map((holiday) => (
                <div
                  key={holiday.id}
                  className="p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{holiday.name}</h3>
                        {holiday.is_optional && (
                          <span className="dayflow-badge-muted text-xs">Optional</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(holiday.date), 'EEEE, MMMM d, yyyy')}
                      </p>
                      {holiday.description && (
                        <p className="text-sm text-muted-foreground mt-2">
                          {holiday.description}
                        </p>
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(holiday)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(holiday.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Past Holidays */}
        {pastHolidays.length > 0 && (
          <div className="dayflow-card">
            <h2 className="text-lg font-display font-semibold mb-4">Past Holidays</h2>
            <div className="overflow-x-auto">
              <table className="dayflow-table">
                <thead>
                  <tr>
                    <th>Holiday</th>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Type</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {pastHolidays.map((holiday) => (
                    <tr key={holiday.id} className="opacity-60">
                      <td className="font-medium">{holiday.name}</td>
                      <td>{format(new Date(holiday.date), 'MMM d, yyyy')}</td>
                      <td className="text-muted-foreground">{holiday.description || '-'}</td>
                      <td>
                        {holiday.is_optional ? (
                          <span className="dayflow-badge-muted">Optional</span>
                        ) : (
                          <span className="dayflow-badge-info">Mandatory</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(holiday.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Holidays;
