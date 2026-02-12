import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ProductoFinanciero } from '../models/producto-financiero.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductoFinancieroService {
  private readonly API_URL = '';
  private readonly AUTHOR_ID = '1';
  
  private productosSubject = new BehaviorSubject<ProductoFinanciero[]>([]);
  public productos$ = this.productosSubject.asObservable();

  constructor(private http: HttpClient) {}

  private getHeaders() {
    return {
      'authorId': this.AUTHOR_ID,
      'Content-Type': 'application/json'
    };
  }

  getProductos(): Observable<ProductoFinanciero[]> {
    return this.http.get<{data: ProductoFinanciero[]}>(`${this.API_URL}/bp/products`, {
      headers: this.getHeaders()
    }).pipe(
      map((response: {data: ProductoFinanciero[]}) => {
        const productos = response.data || [];
        this.productosSubject.next(productos);
        return productos;
      }),
      catchError(this.handleError)
    );
  }

  createProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero> {
    return this.http.post<{message: string, data: ProductoFinanciero}>(`${this.API_URL}/bp/products`, producto, {
      headers: this.getHeaders()
    }).pipe(
      map((response: {message: string, data: ProductoFinanciero}) => {
        const newProducto = response.data;
        const currentProductos = this.productosSubject.value;
        this.productosSubject.next([...currentProductos, newProducto]);
        return newProducto;
      }),
      catchError(this.handleError)
    );
  }

  updateProducto(producto: ProductoFinanciero): Observable<ProductoFinanciero> {
    return this.http.put<{message: string, data: ProductoFinanciero}>(`${this.API_URL}/bp/products/${producto.id}`, producto, {
      headers: this.getHeaders()
    }).pipe(
      map((response: {message: string, data: ProductoFinanciero}) => {
        const updatedProducto = response.data;
        const currentProductos = this.productosSubject.value;
        const index = currentProductos.findIndex(p => p.id === updatedProducto.id);
        if (index !== -1) {
          currentProductos[index] = updatedProducto;
          this.productosSubject.next([...currentProductos]);
        }
        return updatedProducto;
      }),
      catchError(this.handleError)
    );
  }

  deleteProducto(id: string): Observable<string> {
    return this.http.delete<{message: string}>(`${this.API_URL}/bp/products/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      map((response: {message: string}) => {
        const currentProductos = this.productosSubject.value;
        const filteredProductos = currentProductos.filter(p => p.id !== id);
        this.productosSubject.next(filteredProductos);
        return id;
      }),
      catchError(this.handleError)
    );
  }

  verifyProductId(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.API_URL}/bp/products/verification?id=${id}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ha ocurrido un error inesperado';
    
    if (error.error instanceof ErrorEvent) {
      // Error del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del servidor
      switch (error.status) {
        case 400:
          errorMessage = 'Datos inválidos';
          break;
        case 401:
          errorMessage = 'No autorizado';
          break;
        case 404:
          errorMessage = 'Recurso no encontrado';
          break;
        case 500:
          errorMessage = 'Error interno del servidor';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }
}