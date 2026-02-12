import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationComponent } from './notification.component';
import { NotificationService } from '../../services/notification.service';
import { of } from 'rxjs';

describe('NotificationComponent', () => {
  let component: NotificationComponent;
  let fixture: ComponentFixture<NotificationComponent>;
  let notificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    const notificationServiceSpy = jasmine.createSpyObj('NotificationService', 
      ['clearNotification'], 
      { 
        notification$: of(null) 
      });

    await TestBed.configureTestingModule({
      declarations: [NotificationComponent],
      providers: [
        { provide: NotificationService, useValue: notificationServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationComponent);
    component = fixture.componentInstance;
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close notification', () => {
    component.close();
    expect(notificationService.clearNotification).toHaveBeenCalled();
  });

  it('should display notification', () => {
    const mockNotification = {
      type: 'success' as const,
      message: 'Test message'
    };
    
    // Configurar el spy para emitir la notificación mock
    Object.defineProperty(notificationService, 'notification$', {
      get: () => of(mockNotification)
    });
    
    component.ngOnInit();
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.textContent).toContain('Test message');
    expect(compiled.querySelector('.notification-success')).toBeTruthy();
  });

  it('should not display when notification is null', () => {
    component.notification = null;
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.notification')).toBeFalsy();
  });
});