import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should show success notification', (done) => {
    const message = 'Success message';

    service.notification$.subscribe(notification => {
      if (notification) {
        expect(notification.type).toBe('success');
        expect(notification.message).toBe(message);
        expect(notification.duration).toBe(3000);
        done();
      }
    });

    service.showSuccess(message);
  });

  it('should show error notification', (done) => {
    const message = 'Error message';

    service.notification$.subscribe(notification => {
      if (notification) {
        expect(notification.type).toBe('error');
        expect(notification.message).toBe(message);
        expect(notification.duration).toBe(5000);
        done();
      }
    });

    service.showError(message);
  });

  it('should clear notification', (done) => {
    service.showSuccess('Test message');
    
    service.clearNotification();
    
    service.notification$.subscribe(notification => {
      expect(notification).toBeNull();
      done();
    });
  });

  // Nuevos tests para mejorar coverage
  it('should show info notification', (done) => {
    const message = 'Info message';

    service.notification$.subscribe(notification => {
      if (notification) {
        expect(notification.type).toBe('info');
        expect(notification.message).toBe(message);
        expect(notification.duration).toBe(3000); // showInfo usa 3000 por defecto, no 4000
        done();
      }
    });

    service.showInfo(message);
  });

  it('should handle multiple notifications in sequence', () => {
    let notifications: any[] = [];
    
    const subscription = service.notification$.subscribe(notification => {
      notifications.push(notification);
    });

    service.showSuccess('First message');
    service.showError('Second message');
    service.showInfo('Third message');

    expect(notifications.length).toBeGreaterThan(0);
    subscription.unsubscribe();
  });
});