import type {
  AuthResponse, User, Goal, Task, SubTask,
  Schedule, TimeBlock, DailyMetric, Performance
} from '../types';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem('token');
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Erreur réseau' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  login(email: string, password: string) {
    return this.request<AuthResponse>('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  register(name: string, email: string, password: string) {
    return this.request<AuthResponse>('/users/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }

  getProfile() {
    return this.request<User>('/users/profile');
  }

  // Goals
  getGoals(params?: Record<string, string>) {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<Goal[]>(`/goals${query}`);
  }

  createGoal(data: Partial<Goal>) {
    return this.request<Goal>('/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateGoal(id: string, data: Partial<Goal>) {
    return this.request<Goal>(`/goals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  updateGoalProgress(id: string, progress: number) {
    return this.request<Goal>(`/goals/${id}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ progress }),
    });
  }

  deleteGoal(id: string) {
    return this.request<Goal>(`/goals/${id}`, { method: 'DELETE' });
  }

  // Tasks
  getTasks(params?: Record<string, string>) {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<Task[]>(`/tasks${query}`);
  }

  createTask(data: Partial<Task>) {
    return this.request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateTask(id: string, data: Partial<Task>) {
    return this.request<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  deleteTask(id: string) {
    return this.request<Task>(`/tasks/${id}`, { method: 'DELETE' });
  }

  addSubtask(taskId: string, data: Partial<SubTask>) {
    return this.request<Task>(`/tasks/${taskId}/subtasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateSubtask(taskId: string, subtaskId: string, data: Partial<SubTask>) {
    return this.request<Task>(`/tasks/${taskId}/subtasks/${subtaskId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  deleteSubtask(taskId: string, subtaskId: string) {
    return this.request<Task>(`/tasks/${taskId}/subtasks/${subtaskId}`, {
      method: 'DELETE',
    });
  }

  // Schedule
  getScheduleByDate(date: string) {
    return this.request<Schedule>(`/schedule/date/${date}`);
  }

  addTimeBlock(scheduleId: string, data: Partial<TimeBlock>) {
    return this.request<Schedule>(`/schedule/${scheduleId}/timeblocks`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateTimeBlock(scheduleId: string, blockId: string, data: Partial<TimeBlock>) {
    return this.request<Schedule>(`/schedule/${scheduleId}/timeblocks/${blockId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  deleteTimeBlock(scheduleId: string, blockId: string) {
    return this.request<Schedule>(`/schedule/${scheduleId}/timeblocks/${blockId}`, {
      method: 'DELETE',
    });
  }

  // Performance
  getPerformance() {
    return this.request<Performance>('/performance');
  }

  addDailyMetrics(data: Partial<DailyMetric>) {
    return this.request<Performance>('/performance/daily', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  getDailyMetricsRange(start: string, end: string) {
    return this.request<{ dailyMetrics: DailyMetric[] }>(
      `/performance/daily/range?start=${start}&end=${end}`
    );
  }
}

export const api = new ApiService();
