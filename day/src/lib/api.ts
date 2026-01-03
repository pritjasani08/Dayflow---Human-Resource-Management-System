// API Client for PostgreSQL Backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    // Load token from localStorage
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.error || data.message || 'Request failed',
        };
      }

      return { data };
    } catch (error: any) {
      return {
        error: error.message || 'Network error',
      };
    }
  }

  // Auth endpoints
  async signIn(email: string, password: string) {
    const result = await this.request<{
      user: any;
      profile: any;
      role: string;
      token: string;
    }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (result.data?.token) {
      this.setToken(result.data.token);
    }

    return result;
  }

  async signUp(email: string, password: string, metadata: {
    first_name: string;
    last_name: string;
  }) {
    const result = await this.request<{
      user: any;
      profile: any;
      role: string;
      token: string;
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        ...metadata,
      }),
    });

    if (result.data?.token) {
      this.setToken(result.data.token);
    }

    return result;
  }

  async resendVerification(email: string) {
    return this.request('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyEmail(token: string) {
    return this.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  // User endpoints
  async getProfile() {
    return this.request<{ profile: any; role: string }>('/users/profile');
  }

  async updateProfile(data: {
    phone?: string;
    address?: string;
    emergency_contact?: string;
    date_of_birth?: string;
    avatar_url?: string;
  }) {
    return this.request<{ profile: any }>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getAllUsers() {
    return this.request<{ users: any[] }>('/users');
  }

  // Attendance endpoints
  async checkIn() {
    return this.request<{ attendance: any }>('/attendance/checkin', {
      method: 'POST',
    });
  }

  async checkOut() {
    return this.request<{ attendance: any }>('/attendance/checkout', {
      method: 'POST',
    });
  }

  async getAttendance(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ attendance: any[] }>(`/attendance/me${query}`);
  }

  async getAllAttendance(date?: string) {
    const query = date ? `?date=${date}` : '';
    return this.request<{ attendance: any[] }>(`/attendance/all${query}`);
  }

  // Leave endpoints
  async createLeave(data: {
    leave_type: string;
    start_date: string;
    end_date: string;
    reason?: string;
  }) {
    return this.request<{ leave: any }>('/leaves', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMyLeaves() {
    return this.request<{ leaves: any[] }>('/leaves/me');
  }

  async getLeaves(status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.request<{ leaves: any[] }>(`/leaves${query}`);
  }

  async updateLeaveStatus(id: string, status: string) {
    return this.request<{ leave: any }>(`/leaves/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Payroll endpoints
  async getPayroll() {
    return this.request<{ payroll: any[] }>('/payroll/me');
  }

  async getAllPayroll() {
    return this.request<{ payroll: any[] }>('/payroll');
  }

  async createPayroll(data: {
    user_id: string;
    month: number;
    year: number;
    basic_salary: number;
    allowances: number;
    deductions: number;
  }) {
    return this.request<{ payroll: any }>('/payroll', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Announcement endpoints
  async getAnnouncements(activeOnly?: boolean) {
    const query = activeOnly ? '?active_only=true' : '';
    return this.request<{ announcements: any[] }>(`/announcements${query}`);
  }

  async createAnnouncement(data: {
    title: string;
    content: string;
    priority?: string;
    expires_at?: string;
  }) {
    return this.request<{ announcement: any }>('/announcements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAnnouncement(id: string, data: any) {
    return this.request<{ announcement: any }>(`/announcements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAnnouncement(id: string) {
    return this.request(`/announcements/${id}`, {
      method: 'DELETE',
    });
  }

  // Holiday endpoints
  async getHolidays(upcoming?: boolean) {
    const query = upcoming ? '?upcoming=true' : '';
    return this.request<{ holidays: any[] }>(`/holidays${query}`);
  }

  async createHoliday(data: {
    name: string;
    date: string;
    is_optional?: boolean;
    description?: string;
  }) {
    return this.request<{ holiday: any }>('/holidays', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateHoliday(id: string, data: any) {
    return this.request<{ holiday: any }>(`/holidays/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteHoliday(id: string) {
    return this.request(`/holidays/${id}`, {
      method: 'DELETE',
    });
  }

  // Upload avatar (for profile picture)
  async uploadAvatar(file: File): Promise<ApiResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append('avatar', file);

    const url = `${this.baseURL}/users/profile/avatar`;
    const headers: HeadersInit = {};

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.error || 'Upload failed',
        };
      }

      return { data };
    } catch (error: any) {
      return {
        error: error.message || 'Network error',
      };
    }
  }
}

export const api = new ApiClient(API_BASE_URL);

