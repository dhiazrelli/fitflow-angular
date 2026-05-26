export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  fitnessGoal: 'weight-loss' | 'muscle-gain' | 'endurance' | 'general-fitness';
  currentWeight: number;
  height: number;
  joinedDate: string;
  profilePicture?: string;
  bio?: string;
}
