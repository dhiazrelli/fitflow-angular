import { Injectable, signal } from '@angular/core';
import { Buddy } from '../models/buddy.model';

@Injectable({
    providedIn: 'root'
})
export class BuddiesService {
    // Initialize with some dummy data
    private _buddies = signal<Buddy[]>([
        {
            id: 1,
            name: 'Sarah Chen',
            status: 'online',
            lastActive: 'Now',
            avatar: 'https://i.pravatar.cc/150?u=1'
        },
        {
            id: 2,
            name: 'Mike Ross',
            status: 'workout',
            lastActive: '5m ago',
            currentActivity: 'Leg Day',
            avatar: 'https://i.pravatar.cc/150?u=2'
        },
        {
            id: 3,
            name: 'Jessica Pearson',
            status: 'offline',
            lastActive: '2h ago',
            avatar: 'https://i.pravatar.cc/150?u=3'
        }
    ]);

    // Read-only signal for consumers
    buddies = this._buddies.asReadonly();

    constructor() { }

    getBuddyById(id: number): Buddy | undefined {
        return this.buddies().find(b => b.id === id);
    }

    addBuddy(buddy: Buddy) {
        this._buddies.update(current => [...current, buddy]);
    }

    removeBuddy(id: number) {
        this._buddies.update(current => current.filter(b => b.id !== id));
    }

    updateBuddyStatus(id: number, status: Buddy['status'], activity?: string) {
        this._buddies.update(current =>
            current.map(b => {
                if (b.id === id) {
                    return { ...b, status, currentActivity: activity };
                }
                return b;
            })
        );
    }
}
