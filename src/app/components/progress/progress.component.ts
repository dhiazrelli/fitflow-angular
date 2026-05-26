import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ProgressService } from '../../services/progress.service';
import { WorkoutService } from '../../services/workout.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-progress',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="progress-container">
      <div class="progress-header">
        <div>
          <h1>Progress & Achievements</h1>
          <p class="subtitle">Track your fitness journey over time</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card premium-card">
          <div class="stat-icon">⚖️</div>
          <div class="stat-value">{{ progressService.currentWeight() | number:'1.1-1' }} kg</div>
          <div class="stat-label">Current Weight</div>
          @if (progressService.weightChange() !== 0) {
            <div class="stat-change" [class.positive]="progressService.weightChange() < 0" [class.negative]="progressService.weightChange() > 0">
              {{ progressService.weightChange() > 0 ? '+' : '' }}{{ progressService.weightChange() | number:'1.1-1' }} kg
            </div>
          }
        </div>

        <div class="stat-card premium-card">
          <div class="stat-icon">📊</div>
          <div class="stat-value">{{ progressService.bmi() | number:'1.1-1' }}</div>
          <div class="stat-label">BMI</div>
          <div class="stat-badge" [style.background-color]="progressService.bmiCategory().color + '20'" [style.color]="progressService.bmiCategory().color">
            {{ progressService.bmiCategory().label }}
          </div>
        </div>

        <div class="stat-card premium-card">
          <div class="stat-icon">💪</div>
          <div class="stat-value">{{ workoutService.totalWorkouts() }}</div>
          <div class="stat-label">Total Workouts</div>
        </div>

        <div class="stat-card premium-card">
          <div class="stat-icon">🎯</div>
          <div class="stat-value">{{ progressService.unlockedAchievementsCount() }}</div>
          <div class="stat-label">Achievements Unlocked</div>
        </div>
      </div>

      <div class="section">
        <h2>Weight Tracking</h2>
        <div class="card premium-card">
          <form #weightForm="ngForm" (ngSubmit)="addWeight(weightForm)" class="weight-form">
            <div class="form-row">
              <div class="form-group">
                <label>Weight (kg)</label>
                <input ngModel name="weight" type="number" step="0.1" required placeholder="70.5">
              </div>
              <div class="form-group">
                <label>Notes (optional)</label>
                <input ngModel name="notes" type="text" placeholder="Morning weigh-in">
              </div>
            </div>
            <button type="submit" class="btn-primary">Log Weight</button>
          </form>

          @if (progressService.weightHistory().length > 0) {
            <div class="weight-chart">
              <h3>Weight History (Last 30 Days)</h3>
              <div class="chart-container">
                <svg class="chart" viewBox="0 0 800 200" preserveAspectRatio="none">
                  <polyline
                    [attr.points]="getWeightChartPoints()"
                    fill="none"
                    stroke="url(#gradient)"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" [attr.stop-color]="progressService.bmiCategory().color" stop-opacity="1"/>
                      <stop offset="100%" [attr.stop-color]="progressService.bmiCategory().color" stop-opacity="0.3"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div class="chart-labels">
                @for (entry of getRecentWeightHistory(); track entry.id) {
                  <div class="chart-label">
                    <span>{{ entry.weight | number:'1.1-1' }}kg</span>
                    <small>{{ entry.date | date:'MMM d' }}</small>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>

      <div class="section">
        <h2>Workout Statistics</h2>
        <div class="charts-grid">
          <div class="card premium-card">
            <h3>Weekly Activity</h3>
            <div class="bar-chart">
              @for (day of progressService.weeklyWorkoutData(); track day.date) {
                <div class="bar-item">
                  <div class="bar-wrapper">
                    <div class="bar" [style.height.%]="(day.count / maxWeeklyCount) * 100" [style.background]="getBarColor(day.count, maxWeeklyCount)">
                      <span class="bar-value">{{ day.count }}</span>
                    </div>
                  </div>
                  <span class="bar-label">{{ day.date | date:'EEE' }}</span>
                </div>
              }
            </div>
          </div>

          <div class="card premium-card">
            <h3>Monthly Overview</h3>
            <div class="bar-chart">
              @for (month of progressService.monthlyWorkoutData(); track month.month) {
                <div class="bar-item">
                  <div class="bar-wrapper">
                    <div class="bar" [style.height.%]="(month.count / maxMonthlyCount) * 100" [style.background]="getBarColor(month.count, maxMonthlyCount)">
                      <span class="bar-value">{{ month.count }}</span>
                    </div>
                  </div>
                  <span class="bar-label">{{ month.month }}</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <h2>Achievements</h2>
        <div class="achievements-grid">
          @for (achievement of progressService.achievements(); track achievement.id) {
            <div class="achievement-card" [class.unlocked]="achievement.unlockedDate">
              <div class="achievement-icon">{{ achievement.icon }}</div>
              <div class="achievement-content">
                <h3>{{ achievement.title }}</h3>
                <p>{{ achievement.description }}</p>
                <div class="achievement-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="(achievement.progress / achievement.target) * 100"></div>
                  </div>
                  <span class="progress-text">{{ achievement.progress }} / {{ achievement.target }}</span>
                </div>
                @if (achievement.unlockedDate) {
                  <div class="achievement-badge">Unlocked {{ achievement.unlockedDate | date:'MMM d, y' }}</div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
    styles: [`
    .progress-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      min-height: 100vh;
    }

    .progress-header {
      margin-bottom: 2rem;
    }

    .progress-header h1 {
      color: var(--text-primary);
      margin-bottom: 0.5rem;
      font-size: 2.5rem;
      font-weight: 800;
      background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .subtitle {
      color: var(--text-secondary);
      font-size: 1.1rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .premium-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: var(--border-radius-lg);
      padding: 2rem;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.3s ease;
    }

    .premium-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
    }

    .stat-card {
      text-align: center;
      position: relative;
      overflow: hidden;
    }

    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
    }

    .stat-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .stat-value {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
    }

    .stat-label {
      color: var(--text-secondary);
      text-transform: uppercase;
      font-size: 0.75rem;
      letter-spacing: 1px;
      font-weight: 600;
    }

    .stat-change {
      margin-top: 0.5rem;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .stat-change.positive {
      color: var(--success-color);
    }

    .stat-change.negative {
      color: var(--error-color);
    }

    .stat-badge {
      margin-top: 0.5rem;
      padding: 0.25rem 0.75rem;
      border-radius: var(--border-radius-sm);
      font-size: 0.75rem;
      font-weight: 600;
      display: inline-block;
    }

    .section {
      margin-bottom: 3rem;
    }

    .section h2 {
      color: var(--text-primary);
      margin-bottom: 1.5rem;
      font-size: 1.75rem;
      font-weight: 700;
    }

    .card {
      padding: 2rem;
    }

    .weight-form {
      margin-bottom: 2rem;
    }

    .weight-chart {
      margin-top: 2rem;
    }

    .weight-chart h3 {
      color: var(--text-primary);
      margin-bottom: 1rem;
      font-size: 1.25rem;
    }

    .chart-container {
      width: 100%;
      height: 200px;
      margin-bottom: 1rem;
      background: rgba(255, 255, 255, 0.5);
      border-radius: var(--border-radius-md);
      padding: 1rem;
    }

    .chart {
      width: 100%;
      height: 100%;
    }

    .chart-labels {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .chart-label {
      text-align: center;
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    .chart-label span {
      display: block;
      font-weight: 600;
      color: var(--text-primary);
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
    }

    .bar-chart {
      display: flex;
      align-items: flex-end;
      justify-content: space-around;
      height: 200px;
      gap: 0.5rem;
      margin-top: 1rem;
    }

    .bar-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }

    .bar-wrapper {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: flex-end;
    }

    .bar {
      width: 100%;
      background: linear-gradient(180deg, var(--primary-color), var(--accent-color));
      border-radius: var(--border-radius-sm) var(--border-radius-sm) 0 0;
      position: relative;
      min-height: 20px;
      transition: all 0.3s ease;
    }

    .bar:hover {
      opacity: 0.8;
      transform: scaleY(1.05);
    }

    .bar-value {
      position: absolute;
      top: -20px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .bar-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .achievements-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .achievement-card {
      background: rgba(255, 255, 255, 0.95);
      border-radius: var(--border-radius-lg);
      padding: 1.5rem;
      display: flex;
      gap: 1rem;
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }

    .achievement-card.unlocked {
      border-color: var(--success-color);
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(255, 255, 255, 0.95));
    }

    .achievement-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .achievement-icon {
      font-size: 3rem;
      flex-shrink: 0;
    }

    .achievement-content {
      flex: 1;
    }

    .achievement-content h3 {
      color: var(--text-primary);
      margin-bottom: 0.5rem;
      font-size: 1.1rem;
    }

    .achievement-content p {
      color: var(--text-secondary);
      font-size: 0.875rem;
      margin-bottom: 1rem;
    }

    .achievement-progress {
      margin-bottom: 0.5rem;
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: var(--border-color);
      border-radius: var(--border-radius-sm);
      overflow: hidden;
      margin-bottom: 0.5rem;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 0.75rem;
      color: var(--text-secondary);
      font-weight: 600;
    }

    .achievement-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: var(--success-color);
      color: white;
      border-radius: var(--border-radius-sm);
      font-size: 0.75rem;
      font-weight: 600;
      margin-top: 0.5rem;
    }

    @media (max-width: 768px) {
      .progress-container {
        padding: 1rem;
      }

      .charts-grid {
        grid-template-columns: 1fr;
      }

      .bar-chart {
        height: 150px;
      }
    }
  `]
})
export class ProgressComponent implements OnInit {
    private authService = inject(AuthService);
    progressService = inject(ProgressService);
    workoutService = inject(WorkoutService);
    user = this.authService.getCurrentUser();

    ngOnInit() {
      // Achievements are checked automatically when service loads
    }

    getRecentWeightHistory() {
      const history = this.progressService.getWeightHistory(30);
      return history.slice(-7);
    }

    getWeightChartPoints(): string {
      const history = this.progressService.getWeightHistory(30);
      if (history.length === 0) return '';
      
      const weights = history.map(h => h.weight);
      const minWeight = Math.min(...weights);
      const maxWeight = Math.max(...weights);
      const range = maxWeight - minWeight || 1;
      const width = 800;
      const height = 200;
      const stepX = history.length > 1 ? width / (history.length - 1) : 0;
      
      return history.map((entry, index) => {
        const x = index * stepX;
        const normalizedWeight = (entry.weight - minWeight) / range;
        const y = height - (normalizedWeight * height);
        return `${x},${y}`;
      }).join(' ');
    }

    addWeight(form: any) {
      if (form.invalid) return;
      this.progressService.addWeightEntry(
        Number(form.value.weight),
        form.value.notes || undefined
      );
      form.reset();
    }

    get maxWeeklyCount() {
      const data = this.progressService.weeklyWorkoutData();
      if (data.length === 0) return 1;
      const counts = data.map(d => d.count);
      return Math.max(...counts, 1);
    }

    get maxMonthlyCount() {
      const data = this.progressService.monthlyWorkoutData();
      if (data.length === 0) return 1;
      const counts = data.map(d => d.count);
      return Math.max(...counts, 1);
    }

    getBarColor(count: number, max: number): string {
      const percentage = count / max;
      if (percentage >= 0.8) return 'linear-gradient(180deg, #10b981, #059669)';
      if (percentage >= 0.5) return 'linear-gradient(180deg, var(--primary-color), var(--accent-color))';
      return 'linear-gradient(180deg, #f59e0b, #d97706)';
    }
}
