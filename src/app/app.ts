import { Component } from '@angular/core';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard';

@Component({
  selector: 'app-root',
  imports: [UserDashboardComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
}
