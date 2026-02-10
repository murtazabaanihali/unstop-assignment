import { 
  Component, 
  OnInit, 
  OnDestroy, 
  ViewChild, 
  ElementRef, 
  createComponent, 
  EnvironmentInjector,
  ViewContainerRef,
  AfterViewInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../services/user';
import { User, UserRole } from '../../models/user';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-dashboard.html',
  styleUrls: ['./user-dashboard.scss']
})
export class UserDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('modalOutlet', { read: ViewContainerRef }) modalOutlet!: ViewContainerRef;

  users: User[] = [];
  isModalOpen = false;
  isLoading = false;
  isChartLoading = true;
  chartLoaded = false;
  
  private chart: any = null;
  private destroy$ = new Subject<void>();
  private userFormComponentRef: any = null;

  constructor(
    private userService: UserService,
    private environmentInjector: EnvironmentInjector,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userService.users$
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.users = users;
        if (this.chartLoaded && this.chart) {
          this.updateChart();
        }
      });

    this.loadChartJsDynamically();
  }

  ngAfterViewInit(): void {
    if (this.chartLoaded && this.chartCanvas && !this.chart) {
      setTimeout(() => this.initChart(), 0);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    if (this.chart) {
      this.chart.destroy();
    }
    
    if (this.userFormComponentRef) {
      this.userFormComponentRef.destroy();
    }
  }

  private async loadChartJsDynamically(): Promise<void> {
    try {
      const chartModule = await import('chart.js/auto');
      (window as any).Chart = chartModule.default;
      this.chartLoaded = true;
      this.isChartLoading = false;
      this.cdr.detectChanges();
      
      if (this.chartCanvas) {
        setTimeout(() => this.initChart(), 0);
      }
    } catch (error) {
      console.error('Failed to load Chart.js:', error);
      this.isChartLoading = false;
    }
  }

  private initChart(): void {
    if (!this.chartCanvas || !this.chartLoaded || !(window as any).Chart) {
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const distribution = this.userService.getRoleDistribution();
    const data = {
      labels: ['Admin', 'Editor', 'Viewer'],
      datasets: [{
        data: [
          distribution.get('Admin') || 0,
          distribution.get('Editor') || 0,
          distribution.get('Viewer') || 0
        ],
        backgroundColor: [
          '#1c4980',
          '#4a7ab8',
          '#8bb3e8'
        ],
        borderColor: '#ffffff',
        borderWidth: 2
      }]
    };

    const ChartConstructor = (window as any).Chart;
    this.chart = new ChartConstructor(ctx, {
      type: 'pie',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#383838',
              padding: 15,
              font: {
                size: 14
              }
            }
          },
          title: {
            display: true,
            text: 'User Role Distribution',
            color: '#383838',
            font: {
              size: 16,
              weight: 'bold'
            },
            padding: 20
          }
        }
      }
    });
  }

  private updateChart(): void {
    if (!this.chart) return;

    const distribution = this.userService.getRoleDistribution();
    this.chart.data.datasets[0].data = [
      distribution.get('Admin') || 0,
      distribution.get('Editor') || 0,
      distribution.get('Viewer') || 0
    ];
    this.chart.update();
  }

  async openUserForm(): Promise<void> {
    this.isLoading = true;
    
    try {
      const { UserFormComponent } = await import('../user-form/user-form');
      
      this.userFormComponentRef = createComponent(UserFormComponent, {
        environmentInjector: this.environmentInjector
      });
      
      this.userFormComponentRef.instance.userAdded.subscribe((userData: Omit<User, 'id'>) => {
        this.onUserAdded(userData);
      });
      
      this.userFormComponentRef.instance.closed.subscribe(() => {
        this.closeModal();
      });
      
      this.isModalOpen = true;
      this.cdr.detectChanges();
      
      // Attach the component to the view container
      if (this.modalOutlet) {
        this.modalOutlet.insert(this.userFormComponentRef.hostView);
      }
    } catch (error) {
      console.error('Failed to load UserFormComponent:', error);
    } finally {
      this.isLoading = false;
    }
  }

  onUserAdded(userData: Omit<User, 'id'>): void {
    // Defer changes to avoid NG0100 ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.userService.addUser(userData);
      this.closeModal();
    }, 0);
  }

  closeModal(): void {
    this.isModalOpen = false;
    
    if (this.userFormComponentRef) {
      this.userFormComponentRef.destroy();
      this.userFormComponentRef = null;
    }
    
    if (this.modalOutlet) {
      this.modalOutlet.clear();
    }
    
    // Trigger change detection after modal cleanup
    this.cdr.detectChanges();
  }

  getRoleClass(role: UserRole): string {
    return `role-${role.toLowerCase()}`;
  }
}
