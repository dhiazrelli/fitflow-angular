export interface Buddy {
    id: number;
    name: string;
    status: 'online' | 'offline' | 'workout';
    lastActive: string;
    avatar?: string;
    currentActivity?: string;
}
