import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { ProductoListComponent } from './producto-list.component';
import { ProductoFinancieroService } from '../../services/producto-financiero.service';
import { NotificationService } from '../../services/notification.service';
import { of, throwError } from 'rxjs';
import { ProductoFinanciero } from '../../models/producto-financiero.interface';
import { Component } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  template: ''
})
class MockConfirmModalComponent { }

describe('ProductoListComponent', () => {
  let component: ProductoListComponent;
  let fixture: ComponentFixture<ProductoListComponent>;
  let productoService: jasmine.SpyObj<ProductoFinancieroService>;
  let notificationService: jasmine.SpyObj<NotificationService>;

  const mockProductos: ProductoFinanciero[] = [
    {
      id: 'TEST001',
      name: 'Producto Test 1',
      description: 'Descripción del producto test 1',
      logo: 'https://test.com/logo1.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    },
    {
      id: 'TEST002',
      name: 'Producto Test 2',
      description: 'Descripción del producto test 2',
      logo: 'https://test.com/logo2.png',
      date_release: '2024-02-01',
      date_revision: '2025-02-01'
    }
  ];

  beforeEach(async () => {
    const productoServiceSpy = jasmine.createSpyObj('ProductoFinancieroService', 
      ['getProductos', 'deleteProducto']);
    const notificationServiceSpy = jasmine.createSpyObj('NotificationService', 
      ['showSuccess', 'showError']);

    await TestBed.configureTestingModule({
      declarations: [ProductoListComponent, MockConfirmModalComponent],
      imports: [RouterTestingModule, HttpClientTestingModule, FormsModule],
      providers: [
        { provide: ProductoFinancieroService, useValue: productoServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoListComponent);
    component = fixture.componentInstance;
    productoService = TestBed.inject(ProductoFinancieroService) as jasmine.SpyObj<ProductoFinancieroService>;
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;

    productoService.getProductos.and.returnValue(of(mockProductos));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load productos on init', () => {
    component.ngOnInit();
    expect(productoService.getProductos).toHaveBeenCalled();
    expect(component.productos).toEqual(mockProductos);
    expect(component.filteredProductos).toEqual(mockProductos);
  });

  it('should filter productos correctly', (done) => {
    component.productos = mockProductos;
    component.searchTerm = 'Test 1';
    component.onSearch();

    setTimeout(() => {
      expect(component.filteredProductos.length).toBe(1);
      expect(component.filteredProductos[0].name).toBe('Producto Test 1');
      done();
    }, 400);
  });

  it('should calculate pagination correctly', () => {
    component.filteredProductos = mockProductos;
    component.itemsPerPage = 1;
    component.currentPage = 1;

    expect(component.paginatedProductos.length).toBe(1);
    expect(component.totalPages).toBe(2);
    expect(component.startItem).toBe(1);
    expect(component.endItem).toBe(1);
  });

  it('should toggle dropdown', () => {
    component.toggleDropdown('TEST001');
    expect(component.openDropdownId).toBe('TEST001');

    component.toggleDropdown('TEST001');
    expect(component.openDropdownId).toBeNull();
  });

  it('should show delete modal', () => {
    const producto = mockProductos[0];
    component.onDelete(producto);

    expect(component.showDeleteModal).toBe(true);
    expect(component.productoToDelete).toBe(producto);
  });

  // Nuevo test para cubrir más funcionalidad
  it('should handle form submission and cancellation', () => {
    // Test form submitted
    component.onFormSubmitted();
    expect(component.showForm).toBe(false);
    expect(component.isEditMode).toBe(false);
    expect(component.currentProductId).toBeNull();

    // Test form cancelled  
    component.showForm = true;
    component.isEditMode = true;
    component.currentProductId = 'TEST123';
    
    component.onFormCancelled();
    expect(component.showForm).toBe(false);
    expect(component.isEditMode).toBe(false);
    expect(component.currentProductId).toBeNull();
  });

  it('should handle image errors correctly', () => {
    const mockEvent = {
      target: {
        dataset: {} as any,
        src: ''
      }
    };

    component.handleImageError(mockEvent);
    expect(mockEvent.target.dataset.fallback).toBe('true');
    expect(mockEvent.target.src).toContain('data:image/svg+xml');
  });

  // Nuevos tests para mejorar coverage
  it('should handle search with empty term', () => {
    component.productos = mockProductos;
    component.searchTerm = '';
    component.onSearch();

    setTimeout(() => {
      expect(component.filteredProductos).toEqual(mockProductos);
    }, 400);
  });

  it('should handle pagination navigation correctly', () => {
    component.filteredProductos = [...mockProductos, ...mockProductos]; // 4 productos
    component.itemsPerPage = 2;
    component.currentPage = 1;

    // Test next page
    component.nextPage();
    expect(component.currentPage).toBe(2);

    // Test previous page
    component.previousPage();
    expect(component.currentPage).toBe(1);

    // Test edge cases
    component.currentPage = 1;
    component.previousPage(); // Should not go below 1
    expect(component.currentPage).toBe(1);

    component.currentPage = component.totalPages;
    component.nextPage(); // Should not exceed totalPages
    expect(component.currentPage).toBe(component.totalPages);
  });

  it('should calculate pagination properties correctly', () => {
    component.filteredProductos = mockProductos;
    component.itemsPerPage = 1;
    component.currentPage = 2;

    expect(component.startItem).toBe(2);
    expect(component.endItem).toBe(2);
    expect(component.totalPages).toBe(2);
  });

  it('should handle dropdown with mouse event', () => {
    const mockEvent = {
      stopPropagation: jasmine.createSpy('stopPropagation'),
      target: {
        getBoundingClientRect: () => ({ bottom: 100, left: 200 })
      }
    } as any;

    component.toggleDropdown('TEST001', mockEvent);
    
    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(component.dropdownPosition.top).toBe(105);
    expect(component.dropdownPosition.left).toBe(80);
  });

  it('should handle delete confirmation and cancellation', () => {
    const producto = mockProductos[0];
    
    // Test confirm delete
    component.productoToDelete = producto;
    productoService.deleteProducto.and.returnValue(of(producto.id));
    
    component.confirmDelete();
    
    expect(productoService.deleteProducto).toHaveBeenCalledWith(producto.id);
    expect(notificationService.showSuccess).toHaveBeenCalledWith('Producto eliminado exitosamente');
    
    // Test cancel delete
    component.cancelDelete();
    expect(component.showDeleteModal).toBe(false);
    expect(component.productoToDelete).toBeNull();
  });

  it('should handle delete error', () => {
    const producto = mockProductos[0];
    component.productoToDelete = producto;
    
    const error = new Error('Delete failed');
    productoService.deleteProducto.and.returnValue(throwError(error));
    
    component.confirmDelete();
    
    expect(notificationService.showError).toHaveBeenCalledWith('Error al eliminar el producto: Delete failed');
  });

  it('should handle load error', () => {
    const error = new Error('Load failed');
    productoService.getProductos.and.returnValue(throwError(error));
    
    component.ngOnInit();
    
    expect(component.error).toBe('Load failed');
    expect(component.isLoading).toBe(false);
    expect(notificationService.showError).toHaveBeenCalledWith('Error al cargar los productos: Load failed');
  });

  it('should refresh data correctly', () => {
    component.searchTerm = 'test search';
    component.currentPage = 3;
    
    component.refresh();
    
    expect(component.searchTerm).toBe('');
    expect(component.currentPage).toBe(1);
    expect(productoService.getProductos).toHaveBeenCalled();
  });

  it('should handle items per page change', () => {
    component.currentPage = 3;
    
    component.onItemsPerPageChange();
    
    expect(component.currentPage).toBe(1);
  });
});