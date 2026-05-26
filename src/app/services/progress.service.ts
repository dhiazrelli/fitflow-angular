import { inject, Injectable, signal, computed } from '@angular/core';
import { AuthService } from './auth.service';
import { WorkoutService } from './workout.service';

export interface WeightEntry {
  id: number;
  userId: string;
  weight: number;
  date: string;
  notes?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedDate?: string;
  progress: number;
  target: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private authService = inject(AuthService);
  private workoutService = inject(WorkoutService);

  weightHistory = signal<WeightEntry[]>([]);
  achievements = signal<Achievement[]>([]);

  // Computed signals
  currentWeight = computed(() => {
    const history = this.weightHistory();
    if (history.length === 0) {
      const user = this.authService.getCurrentUser();
      return user?.currentWeight || 0;
    }
    return history[history.length - 1].weight;
  });

  weightChange = computed(() => {
    const history = this.weightHistory();
    if (history.length < 2) return 0;
    const oldest = history[0].weight;
    const newest = history[history.length - 1].weight;
    return newest - oldest;
  });

  bmi = computed(() => {
    const user = this.authService.getCurrentUser();
    const weight = this.currentWeight();
    const height = user?.height || 0;
    if (height === 0) return 0;
    return (weight / ((height / 100) ** 2));
  });

  bmiCategory = computed(() => {
    const bmiValue = this.bmi();
    if (bmiValue < 18.5) return { label: 'Underweight', color: '#3b82f6' };
    if (bmiValue < 25) return { label: 'Normal', color: '#10b981' };
    if (bmiValue < 30) return { label: 'Overweight', color: '#f59e0b' };
    return { label: 'Obese', color: '#ef4444' };
  });

  unlockedAchievementsCount = computed(() => {
    return this.achievements().filter(a => a.unlockedDate).length;
  });

  weeklyWorkoutData = computed(() => {
    const workouts = this.workoutService.workouts();
    const data: { date: string; count: number }[] = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const count = workouts.filter(w => 
        w.date.split('T')[0] === dateStr
      ).length;
      data.push({ date: dateStr, count });
    }
    return data;
  });

  monthlyWorkoutData = computed(() => {
    const workouts = this.workoutService.workouts();
    const data: { month: string; count: number }[] = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthStr = date.toLocaleDateString('en-US', { month: 'short' });
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const count = workouts.filter(w => {
        const workoutDate = new Date(w.date);
        return workoutDate >= monthStart && workoutDate <= monthEnd;
      }).length;
      
      data.push({ month: monthStr, count });
    }
    return data;
  });

  private get weightKey(): string {
    const user = this.authService.getCurrentUser();
    return `fitflow_weight_${user?.id || 'guest'}`;
  }

  private get achievementsKey(): string {
    const user = this.authService.getCurrentUser();
    return `fitflow_achievements_${user?.id || 'guest'}`;
  }

  constructor() {
    this.loadWeightHistory();
    this.loadAchievements();
    this.checkAchievements();
    
    // Listen for workout additions to check achievements
    window.addEventListener('workoutAdded', () => {
      this.checkAchievements();
    });
  }

  private loadWeightHistory(): void {
    const stored = localStorage.getItem(this.weightKey);
    if (stored) {
      this.weightHistory.set(JSON.parse(stored));
    } else {
      // Initialize with current weight if available
      const user = this.authService.getCurrentUser();
      if (user?.currentWeight) {
        const initialEntry: WeightEntry = {
          id: Date.now(),
          userId: user.id,
          weight: user.currentWeight,
          date: new Date().toISOString(),
          notes: 'Initial weight'
        };
        this.weightHistory.set([initialEntry]);
        this.saveWeightHistory();
      }
    }
  }

  private saveWeightHistory(): void {
    localStorage.setItem(this.weightKey, JSON.stringify(this.weightHistory()));
  }

  private loadAchievements(): void {
    const stored = localStorage.getItem(this.achievementsKey);
    if (stored) {
      this.achievements.set(JSON.parse(stored));
    } else {
      this.initializeAchievements();
    }
  }

  private saveAchievements(): void {
    localStorage.setItem(this.achievementsKey, JSON.stringify(this.achievements()));
  }

  private initializeAchievements(): void {
    const initialAchievements: Achievement[] = [
      {
        id: 'first_workout',
        title: 'First Steps',
        description: 'Complete your first workout',
        icon: '🎯',
        progress: 0,
        target: 1
      },
      {
        id: 'week_warrior',
        title: 'Week Warrior',
        description: 'Complete 5 workouts in a week',
        icon: '🔥',
        progress: 0,
        target: 5
      },
      {
        id: 'month_master',
        title: 'Month Master',
        description: 'Complete 20 workouts in a month',
        icon: '💪',
        progress: 0,
        target: 20
      },
      {
        id: 'century',
        title: 'Century Club',
        description: 'Complete 100 total workouts',
        icon: '🏆',
        progress: 0,
        target: 100
      },
      {
        id: 'streak_7',
        title: '7 Day Streak',
        description: 'Work out 7 days in a row',
        icon: '⚡',
        progress: 0,
        target: 7
      }
    ];
    this.achievements.set(initialAchievements);
    this.saveAchievements();
  }

  addWeightEntry(weight: number, notes?: string): void {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    const entry: WeightEntry = {
      id: Date.now(),
      userId: user.id,
      weight,
      date: new Date().toISOString(),
      notes
    };

    this.weightHistory.update(history => [...history, entry]);
    this.saveWeightHistory();
    
    // Update user's current weight
    this.authService.updateProfile({ currentWeight: weight });
    this.checkAchievements();
  }

  getWeightHistory(days: number = 30): WeightEntry[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return this.weightHistory().filter(entry => 
      new Date(entry.date) >= cutoff
    );
  }

  checkAchievements(): void {
    const workouts = this.workoutService.workouts();
    const achievements = this.achievements();
    
    const updated = achievements.map(achievement => {
      if (achievement.unlockedDate) return achievement;

      let progress = 0;
      switch (achievement.id) {
        case 'first_workout':
          progress = workouts.length >= 1 ? 1 : 0;
          break;
        case 'week_warrior':
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          progress = workouts.filter(w => new Date(w.date) >= weekAgo).length;
          break;
        case 'month_master':
          const monthAgo = new Date();
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          progress = workouts.filter(w => new Date(w.date) >= monthAgo).length;
          break;
        case 'century':
          progress = workouts.length;
          break;
        case 'streak_7':
          // Simple streak calculation
          const sortedWorkouts = [...workouts].sort((a, b) => 
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );
          let streak = 0;
          let currentDate = new Date();
          currentDate.setHours(0, 0, 0, 0);
          
          for (const workout of sortedWorkouts) {
            const workoutDate = new Date(workout.date);
            workoutDate.setHours(0, 0, 0, 0);
            const diffDays = Math.floor((currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
            
            if (diffDays === streak) {
              streak++;
            } else if (diffDays > streak) {
              break;
            }
          }
          progress = streak;
          break;
      }

      const updatedAchievement = {
        ...achievement,
        progress: Math.min(progress, achievement.target)
      };

      if (progress >= achievement.target && !achievement.unlockedDate) {
        updatedAchievement.unlockedDate = new Date().toISOString();
      }

      return updatedAchievement;
    });

    this.achievements.set(updated);
    this.saveAchievements();
  }
}


