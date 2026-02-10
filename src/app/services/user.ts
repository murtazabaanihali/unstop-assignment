import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, UserRole } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly STORAGE_KEY = 'users_data';
  
  private usersSubject: BehaviorSubject<User[]>;
  public users$: Observable<User[]>;

  constructor() {
    const storedUsers = this.loadFromStorage();
    this.usersSubject = new BehaviorSubject<User[]>(storedUsers);
    this.users$ = this.usersSubject.asObservable();
  }

  private loadFromStorage(): User[] {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    }
    return this.getInitialUsers();
  }

  private saveToStorage(users: User[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    }
  }

  private getInitialUsers(): User[] {
    return [
      { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Admin' },
      { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'Editor' },
      { id: '3', name: 'Bob Wilson', email: 'bob@example.com', role: 'Viewer' },
      { id: '4', name: 'Alice Brown', email: 'alice@example.com', role: 'Editor' },
      { id: '5', name: 'Charlie Davis', email: 'charlie@example.com', role: 'Viewer' }
    ];
  }

  addUser(userData: Omit<User, 'id'>): void {
    const currentUsers = this.usersSubject.getValue();
    const newUser: User = {
      ...userData,
      id: this.generateId()
    };
    const updatedUsers = [...currentUsers, newUser];
    this.usersSubject.next(updatedUsers);
    this.saveToStorage(updatedUsers);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  getRoleDistribution(): Map<UserRole, number> {
    const users = this.usersSubject.getValue();
    const distribution = new Map<UserRole, number>();
    
    const roles: UserRole[] = ['Admin', 'Editor', 'Viewer'];
    roles.forEach(role => distribution.set(role, 0));
    
    users.forEach(user => {
      const current = distribution.get(user.role) || 0;
      distribution.set(user.role, current + 1);
    });
    
    return distribution;
  }
}
