// User types
export interface FocusMetrics {
  averageFocusTime: number;
  disciplineScore: number;
  completionRate: number;
}

export interface UserPreferences {
  notificationType: 'soft' | 'medium' | 'extreme';
  blockingMode: boolean;
  dailyChallenges: boolean;
}

export interface UserProfile {
  energyLevel: number;
  productiveHours: { start: string; end: string };
  focusMetrics: FocusMetrics;
  preferences: UserPreferences;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  profile: UserProfile;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Goal types
export interface Goal {
  _id: string;
  user: string;
  title: string;
  description?: string;
  specific: string;
  measurable: {
    metrics: string[];
    targetValue?: number;
    currentValue: number;
  };
  timebound: {
    startDate: string;
    targetDate: string;
    estimatedCompletionDate?: string;
  };
  priority: number;
  progress: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'on_hold';
  tags: string[];
  completionDate?: string;
  createdAt: string;
  updatedAt: string;
}

// Task types
export interface MicroAction {
  _id?: string;
  title: string;
  completed: boolean;
  estimatedDuration?: number;
  instructions?: string;
}

export interface SubTask {
  _id?: string;
  title: string;
  description?: string;
  estimatedDuration: number;
  actualDuration?: number;
  status: 'pending' | 'in_progress' | 'completed';
  priority: number;
  startedAt?: string;
  completedAt?: string;
  microActions: MicroAction[];
}

export interface Task {
  _id: string;
  user: string;
  goal: string | { _id: string; title: string };
  title: string;
  description?: string;
  subtasks: SubTask[];
  expectedOutput?: string;
  priority: number;
  estimatedDuration: number;
  actualDuration?: number;
  status: 'pending' | 'in_progress' | 'completed';
  scheduledFor?: string;
  startedAt?: string;
  completedAt?: string;
  difficulty: number;
  focusRequired: number;
  tags: string[];
  dependencies: string[];
  createdAt: string;
  updatedAt: string;
}

// Schedule types
export interface TimeBlock {
  _id?: string;
  startTime: string;
  endTime: string;
  task?: string;
  subtask?: string;
  title: string;
  description?: string;
  type: 'focus' | 'break' | 'routine' | 'meeting' | 'learning' | 'exercise';
  completed: boolean;
  actualStartTime?: string;
  actualEndTime?: string;
  energyRequirement: number;
}

export interface ScheduleRoutine {
  enabled: boolean;
  startTime: string;
  duration: number;
}

export interface UserMetrics {
  plannedProductiveTime: number;
  actualProductiveTime: number;
  completedTasks: number;
  plannedTasks: number;
  energyLevel?: number;
  focusScore?: number;
}

export interface Schedule {
  _id: string;
  user: string;
  date: string;
  dayStatus: 'planned' | 'in_progress' | 'completed' | 'adjusted';
  timeBlocks: TimeBlock[];
  morningRoutine: ScheduleRoutine;
  eveningRoutine: ScheduleRoutine;
  userMetrics: UserMetrics;
}

// Performance types
export interface DailyMetric {
  _id?: string;
  date: string;
  plannedTasks: number;
  completedTasks: number;
  plannedDuration: number;
  actualDuration: number;
  focusScore: number;
  disciplineScore: number;
  energyLevel: { morning?: number; afternoon?: number; evening?: number };
  distractions: { count: number; duration: number };
  goalProgress: { goal: string; progressIncrement: number }[];
}

export interface PerformanceTrends {
  mostProductiveDay?: string;
  mostProductiveTime?: string;
  improvementRate?: number;
  consistencyScore?: number;
}

export interface Insight {
  _id?: string;
  date: string;
  type: 'strength' | 'weakness' | 'opportunity';
  description: string;
  suggestedAction: string;
}

export interface Performance {
  _id: string;
  user: string;
  dailyMetrics: DailyMetric[];
  weeklyMetrics: {
    startDate?: string;
    endDate?: string;
    averageDailyScore?: number;
    tasksCompleted: number;
    disciplineScore: number;
    productiveHours: number;
    weekNumber?: number;
  };
  monthlyMetrics: {
    month?: number;
    year?: number;
    averageWeeklyScore?: number;
    goalsCompleted: number;
    topPerformanceDay?: string;
  };
  performanceTrends: PerformanceTrends;
  insights: Insight[];
}
