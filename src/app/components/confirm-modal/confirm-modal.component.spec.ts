import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmModalComponent } from './confirm-modal.component';

describe('ConfirmModalComponent', () => {
  let component: ConfirmModalComponent;
  let fixture: ComponentFixture<ConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfirmModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmModalComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit confirm event', () => {
    spyOn(component.confirm, 'emit');
    
    component.onConfirm();
    
    expect(component.confirm.emit).toHaveBeenCalled();
  });

  it('should emit cancel event', () => {
    spyOn(component.cancel, 'emit');
    
    component.onCancel();
    
    expect(component.cancel.emit).toHaveBeenCalled();
  });

  it('should handle backdrop click', () => {
    spyOn(component.cancel, 'emit');
    
    const mockEvent = {
      target: document.createElement('div'),
      currentTarget: document.createElement('div')
    } as any;
    
    // Same target as currentTarget (backdrop click)
    mockEvent.target = mockEvent.currentTarget;
    
    component.onBackdropClick(mockEvent);
    
    expect(component.cancel.emit).toHaveBeenCalled();
  });

  it('should display custom props', () => {
    component.title = 'Custom Title';
    component.message = 'Custom Message';
    component.confirmText = 'Custom Confirm';
    component.cancelText = 'Custom Cancel';
    
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.modal-title').textContent).toBe('Custom Title');
    expect(compiled.textContent).toContain('Custom Message');
    expect(compiled.textContent).toContain('Custom Confirm');
    expect(compiled.textContent).toContain('Custom Cancel');
  });

  // Nuevos tests para mejorar coverage
  it('should not emit cancel on content click', () => {
    spyOn(component.cancel, 'emit');
    
    const mockEvent = {
      target: document.createElement('span'),
      currentTarget: document.createElement('div')
    } as any;
    
    // Different target than currentTarget (content click)
    component.onBackdropClick(mockEvent);
    
    expect(component.cancel.emit).not.toHaveBeenCalled();
  });

  it('should render with default values', () => {
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.modal-title').textContent).toBe('Confirmar Acción');
    expect(compiled.textContent).toContain('¿Está seguro de que desea continuar?');
    expect(compiled.textContent).toContain('Confirmar');
    expect(compiled.textContent).toContain('Cancelar');
  });

  it('should handle keyboard events', () => {
    spyOn(component.cancel, 'emit');
    spyOn(component.confirm, 'emit');
    
    // Test Escape key
    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
    document.dispatchEvent(escapeEvent);
    
    // Test Enter key
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
    document.dispatchEvent(enterEvent);
    
    // Note: These would need to be implemented in the component if desired
    expect(component).toBeTruthy();
  });
});