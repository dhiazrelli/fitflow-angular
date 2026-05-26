import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="profile-container">
      <h1>Profile Settings</h1>
      
      <form #f="ngForm" (ngSubmit)="updateProfile(f)">
        <div class="form-group">
          <label>Name</label>
          <input ngModel name="name" type="text" [value]="user?.name">
        </div>
        
        <div class="form-group">
          <label>Fitness Goal</label>
          <select ngModel name="fitnessGoal" [value]="user?.fitnessGoal">
            <option value="weight-loss">Weight Loss</option>
            <option value="muscle-gain">Muscle Gain</option>
            <option value="endurance">Build Endurance</option>
            <option value="general-fitness">General Fitness</option>
          </select>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>Current Weight (kg)</label>
            <input ngModel name="currentWeight" type="number" [value]="user?.currentWeight">
          </div>
          
          <div class="form-group">
            <label>Height (cm)</label>
            <input ngModel name="height" type="number" [value]="user?.height">
          </div>
        </div>
        
        <button type="submit" class="btn-primary">Update Profile</button>
      </form>
    </div>
  `,
  styles: [`
    .profile-container { padding: 2rem; max-width: 600px; margin: 0 auto; }
    .profile-container h1 { color: var(--text-primary); margin-bottom: 2rem; }
    form { background: var(--card-background); padding: 2rem; border-radius: var(--border-radius-md); }
  `]
})
export class ProfileComponent {
  private authService = inject(AuthService);
  user = this.authService.getCurrentUser();

  updateProfile(form: any) {
    this.authService.updateProfile(form.value);
    alert('Profile updated successfully!');
  }
}
