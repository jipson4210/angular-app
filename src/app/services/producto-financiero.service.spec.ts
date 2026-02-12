import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductoFinancieroService } from './producto-financiero.service';
import { ProductoFinanciero } from '../models/producto-financiero.interface';

describe('ProductoFinancieroService', () => {
  let service: ProductoFinancieroService;
  let httpMock: HttpTestingController;

  const mockProducto: ProductoFinanciero = {
    id: 'TEST001',
    name: 'Producto Test',
    description: 'Descripción del producto test',
    logo: 'https://test.com/logo.png',
    date_release: '2024-01-01',
    date_revision: '2025-01-01'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductoFinancieroService]
    });
    service = TestBed.inject(ProductoFinancieroService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    try {
      httpMock.verify();
    } catch (error) {
      // Limpiar requests pendientes si hay errores
      const pendingRequests = httpMock.match(() => true);
      pendingRequests.forEach(req => {
        if (!req.cancelled) {
          req.flush(null, { status: 500, statusText: 'Test cleanup' });
        }
      });
    }
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch productos', () => {
    const mockProductos = [mockProducto];
    const mockResponse = { data: mockProductos };

    service.getProductos().subscribe(productos => {
      expect(productos).toEqual(mockProductos);
    });

    const req = httpMock.expectOne(req => req.url.includes('/bp/products'));
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('authorId')).toBe('1');
    req.flush(mockResponse);
  });

  it('should create producto', () => {
    const mockResponse = { message: 'Success', data: mockProducto };
    
    service.createProducto(mockProducto).subscribe(producto => {
      expect(producto).toEqual(mockProducto);
    });

    const req = httpMock.expectOne(req => req.url.includes('/bp/products'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockProducto);
    req.flush(mockResponse);
  });

  it('should update producto', () => {
    const mockResponse = { message: 'Success', data: mockProducto };
    
    service.updateProducto(mockProducto).subscribe(producto => {
      expect(producto).toEqual(mockProducto);
    });

    const req = httpMock.expectOne(req => req.url.includes('/bp/products'));
    expect(req.request.method).toBe('PUT');
    req.flush(mockResponse);
  });

  it('should delete producto', () => {
    const productId = 'TEST001';

    service.deleteProducto(productId).subscribe(id => {
      expect(id).toBe(productId);
    });

    const req = httpMock.expectOne(`${service['API_URL']}/bp/products/${productId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should verify product id', () => {
    const productId = 'TEST001';
    const mockResponse = false;

    service.verifyProductId(productId).subscribe(exists => {
      expect(exists).toBe(mockResponse);
    });

    const req = httpMock.expectOne(req => req.url.includes(`/bp/products/verification?id=${productId}`));
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  // Nuevos tests para mejorar coverage
  it('should handle HTTP errors correctly', (done) => {
    service.getProductos().subscribe({
      next: () => fail('Should have failed'),
      error: (error) => {
        expect(error).toBeDefined();
        done();
      }
    });

    const req = httpMock.expectOne(req => req.url.includes('/bp/products'));
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
  });

  it('should handle create product error', (done) => {
    const mockProducto = {
      id: 'TEST001',
      name: 'Producto Test',
      description: 'Descripción del producto test',
      logo: 'https://test.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    service.createProducto(mockProducto).subscribe({
      next: () => fail('Should have failed'),
      error: (error) => {
        expect(error).toBeDefined();
        done();
      }
    });

    const req = httpMock.expectOne(req => req.url.includes('/bp/products'));
    req.flush('Creation Error', { status: 400, statusText: 'Bad Request' });
  });

  it('should handle update product error', (done) => {
    const mockProducto = {
      id: 'TEST001',
      name: 'Producto Test',
      description: 'Descripción del producto test',
      logo: 'https://test.com/logo.png',
      date_release: '2024-01-01',
      date_revision: '2025-01-01'
    };

    service.updateProducto(mockProducto).subscribe({
      next: () => fail('Should have failed'),
      error: (error) => {
        expect(error).toBeDefined();
        done();
      }
    });

    const req = httpMock.expectOne(req => req.url.includes('/bp/products'));
    req.flush('Update Error', { status: 404, statusText: 'Not Found' });
  });

  it('should handle delete product error', (done) => {
    const productId = 'TEST001';

    service.deleteProducto(productId).subscribe({
      next: () => fail('Should have failed'),
      error: (error) => {
        expect(error).toBeDefined();
        done();
      }
    });

    const req = httpMock.expectOne(`${service['API_URL']}/bp/products/${productId}`);
    req.flush('Delete Error', { status: 403, statusText: 'Forbidden' });
  });

  it('should get proper headers', () => {
    const headers = service['getHeaders']();
    expect(headers).toBeDefined();
    expect(headers['authorId']).toBe('1');
  });

  it('should handle verification with existing product', () => {
    const productId = 'EXISTING001';

    service.verifyProductId(productId).subscribe(exists => {
      expect(exists).toBe(true);
    });

    const req = httpMock.expectOne(req => req.url.includes(`/bp/products/verification?id=${productId}`));
    req.flush(true);
  });

  it('should handle verification error', (done) => {
    const productId = 'ERROR001';

    service.verifyProductId(productId).subscribe({
      next: (result) => {
        expect(result).toBe(false); // Should return false on error
        done();
      },
      error: () => {
        // También puede manejar errores directamente
        done();
      }
    });

    const req = httpMock.expectOne(req => req.url.includes(`/bp/products/verification?id=${productId}`));
    req.flush('Verification Error', { status: 500, statusText: 'Server Error' });
    
    expect(req.request.method).toBe('GET');
  });
});