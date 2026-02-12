import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductoFormComponent } from './producto-form.component';
import { ProductoFinancieroService } from '../../services/producto-financiero.service';
import { NotificationService } from '../../services/notification.service';
import { of } from 'rxjs';

describe('ProductoFormComponent', () => {
  let component: ProductoFormComponent;
  let fixture: ComponentFixture<ProductoFormComponent>;
  let productoService: jasmine.SpyObj<ProductoFinancieroService>;
  let notificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    const productoServiceSpy = jasmine.createSpyObj('ProductoFinancieroService', 
      ['getProductos', 'createProducto', 'updateProducto', 'verifyProductId']);
    const notificationServiceSpy = jasmine.createSpyObj('NotificationService', 
      ['showSuccess', 'showError']);

    await TestBed.configureTestingModule({
      declarations: [ProductoFormComponent],
      imports: [ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule],
      providers: [
        { provide: ProductoFinancieroService, useValue: productoServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoFormComponent);
    component = fixture.componentInstance;
    productoService = TestBed.inject(ProductoFinancieroService) as jasmine.SpyObj<ProductoFinancieroService>;
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;

    productoService.getProductos.and.returnValue(of([]));
    productoService.verifyProductId.and.returnValue(of(false));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form', () => {
    component.ngOnInit();
    expect(component.productoForm).toBeDefined();
    expect(component.productoForm.get('id')).toBeDefined();
    expect(component.productoForm.get('name')).toBeDefined();
    expect(component.productoForm.get('description')).toBeDefined();
    expect(component.productoForm.get('logo')).toBeDefined();
    expect(component.productoForm.get('date_release')).toBeDefined();
    expect(component.productoForm.get('date_revision')).toBeDefined();
  });

  it('should validate form fields', () => {
    component.ngOnInit();
    
    // Test required validation
    expect(component.productoForm.get('id')?.invalid).toBeTruthy();
    expect(component.productoForm.get('name')?.invalid).toBeTruthy();
    expect(component.productoForm.get('description')?.invalid).toBeTruthy();
    expect(component.productoForm.get('logo')?.invalid).toBeTruthy();
    expect(component.productoForm.get('date_release')?.invalid).toBeTruthy();
    expect(component.productoForm.get('date_revision')?.invalid).toBeTruthy();

    // Test valid values
    component.productoForm.patchValue({
      id: 'TEST001',
      name: 'Test Product Name',
      description: 'This is a test product description that is long enough',
      logo: 'https://test.com/logo.png',
      date_release: '2024-12-31',
      date_revision: '2025-12-31'
    });

    expect(component.productoForm.get('id')?.valid).toBeTruthy();
    expect(component.productoForm.get('name')?.valid).toBeTruthy();
    expect(component.productoForm.get('description')?.valid).toBeTruthy();
    expect(component.productoForm.get('logo')?.valid).toBeTruthy();
  });

  it('should auto-calculate revision date', async () => {
    component.ngOnInit();
    
    const releaseDate = '2024-01-01';
    component.productoForm.get('date_release')?.setValue(releaseDate);
    
    // Esperar a que se procese el cambio
    fixture.detectChanges();
    await fixture.whenStable();
    
    const revisionDate = component.productoForm.get('date_revision')?.value;
    expect(revisionDate).toBe('2025-01-01');
  });

  it('should return correct error messages', () => {
    component.ngOnInit();
    
    const idControl = component.productoForm.get('id');
    idControl?.setValue('');
    idControl?.markAsTouched();
    
    expect(component.getErrorMessage('id')).toBe('Este campo es requerido');
    
    idControl?.setValue('AB');
    expect(component.getErrorMessage('id')).toBe('El ID debe tener entre 3 y 10 caracteres');
  });

  it('should reset form correctly', () => {
    component.ngOnInit();
    
    component.productoForm.patchValue({
      id: 'TEST001',
      name: 'Test Product'
    });
    
    component.onReset();
    
    expect(component.productoForm.get('id')?.value).toBeNull();
    expect(component.productoForm.get('name')?.value).toBeNull();
  });

  // Nuevos tests para mejorar coverage
  it('should handle edit mode with productId input', () => {
    const mockProducto = {
      id: 'TEST001',
      name: 'Test Product',
      description: 'Test Description',
      logo: 'https://test.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    productoService.getProductos.and.returnValue(of([mockProducto]));
    
    component.editMode = true;
    component.productId = 'TEST001';
    component.ngOnChanges();
    
    expect(component.isEditMode).toBe(true);
    expect(component.currentProductId).toBe('TEST001');
  });

  it('should handle non-edit mode input changes', () => {
    component.editMode = false;
    component.productId = null;
    component.ngOnChanges();
    
    expect(component.isEditMode).toBe(false);
    expect(component.currentProductId).toBeNull();
    expect(component.productoForm.get('id')?.enabled).toBe(true);
  });

  it('should handle form submission with embeded mode', () => {
    component.editMode = true;
    component.productoForm.patchValue({
      id: 'TEST001',
      name: 'Test Product',
      description: 'Test Description Test Description',
      logo: 'https://test.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    });

    productoService.createProducto.and.returnValue(of({
      id: 'TEST001',
      name: 'Test Product', 
      description: 'Test Description Test Description',
      logo: 'https://test.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    }));

    spyOn(component.formSubmitted, 'emit');
    
    component.onSubmit();
    
    expect(component.formSubmitted.emit).toHaveBeenCalled();
  });

  it('should handle form cancellation with embedded mode', () => {
    component.editMode = true;
    spyOn(component.formCancelled, 'emit');
    
    component.onCancel();
    
    expect(component.formCancelled.emit).toHaveBeenCalled();
  });

  it('should mark form as touched when invalid', () => {
    component.ngOnInit();
    component.productoForm.get('id')?.setValue('');
    
    component.onSubmit();
    
    expect(component.productoForm.get('id')?.touched).toBe(true);
  });

  it('should return false when no error exists', () => {
    component.ngOnInit();
    component.productoForm.get('id')?.setValue('VALID123');
    
    expect(component.hasError('id')).toBe(false);
  });

  it('should handle different error types', () => {
    component.ngOnInit();
    
    const nameControl = component.productoForm.get('name');
    nameControl?.setValue('AB');
    nameControl?.markAsTouched();
    
    expect(component.getErrorMessage('name')).toBe('El nombre debe tener entre 5 y 100 caracteres');
    
    const descControl = component.productoForm.get('description');
    descControl?.setValue('Short');
    descControl?.markAsTouched();
    
    expect(component.getErrorMessage('description')).toBe('La descripción debe tener entre 10 y 200 caracteres');
  });

  it('should load product and handle not found', () => {
    productoService.getProductos.and.returnValue(of([]));
    spyOn(component, 'loadProduct' as any).and.callThrough();
    
    component['loadProduct']('NONEXISTENT');
    
    expect(notificationService.showError).toHaveBeenCalledWith('Producto no encontrado');
  });
});