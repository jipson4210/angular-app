import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ProductoFinancieroService } from '../../services/producto-financiero.service';
import { NotificationService } from '../../services/notification.service';
import { ProductoFinanciero } from '../../models/producto-financiero.interface';

@Component({
  selector: 'app-producto-list',
  templateUrl: './producto-list.component.html',
  styleUrls: ['./producto-list.component.css']
})
export class ProductoListComponent implements OnInit, OnDestroy {
  productos: ProductoFinanciero[] = [];
  filteredProductos: ProductoFinanciero[] = [];
  searchTerm = '';
  itemsPerPage = 5;
  currentPage = 1;
  isLoading = false;
  error: string | null = null;
  openDropdownId: string | null = null;
  dropdownPosition = { top: 0, left: 0 };
  showDeleteModal = false;
  productoToDelete: ProductoFinanciero | null = null;

  // Propiedades para controlar el formulario
  showForm = false;
  isEditMode = false;
  currentProductId: string | null = null;

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private productoService: ProductoFinancieroService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.setupSearch();
  }

  ngOnInit(): void {
    this.loadProductos();
    
    // Suscribirse a los cambios del servicio
    this.productoService.productos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(productos => {
        if (productos.length > 0) {
          this.productos = productos;
          this.filterProductos(this.searchTerm);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.filterProductos(searchTerm);
    });
  }

  private loadProductos(): void {
    this.isLoading = true;
    this.error = null;

    this.productoService.getProductos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (productos) => {
          this.productos = productos;
          this.filteredProductos = productos;
          this.isLoading = false;
        },
        error: (error) => {
          this.error = error.message;
          this.isLoading = false;
          this.notificationService.showError('Error al cargar los productos: ' + error.message);
        }
      });
  }

  onSearch(): void {
    this.searchSubject.next(this.searchTerm);
  }

  private filterProductos(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredProductos = [...this.productos];
    } else {
      const term = searchTerm.toLowerCase().trim();
      this.filteredProductos = this.productos.filter(producto =>
        producto.name.toLowerCase().includes(term) ||
        producto.description.toLowerCase().includes(term) ||
        producto.id.toLowerCase().includes(term)
      );
    }
    this.currentPage = 1;
  }

  onItemsPerPageChange(): void {
    this.currentPage = 1;
  }

  get paginatedProductos(): ProductoFinanciero[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredProductos.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProductos.length / this.itemsPerPage);
  }

  get startItem(): number {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get endItem(): number {
    const end = this.currentPage * this.itemsPerPage;
    return Math.min(end, this.filteredProductos.length);
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  toggleDropdown(productId: string, event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      this.dropdownPosition = {
        top: rect.bottom + window.scrollY + 5,
        left: rect.left + window.scrollX - 120
      };
    }
    this.openDropdownId = this.openDropdownId === productId ? null : productId;
  }

  closeDropdown(): void {
    this.openDropdownId = null;
  }

  onEdit(producto: ProductoFinanciero): void {
    this.closeDropdown();
    this.isEditMode = true;
    this.currentProductId = producto.id;
    this.showForm = true;
  }

  onDelete(producto: ProductoFinanciero): void {
    this.closeDropdown();
    this.productoToDelete = producto;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (this.productoToDelete) {
      this.productoService.deleteProducto(this.productoToDelete.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.showSuccess('Producto eliminado exitosamente');
            this.loadProductos();
            this.cancelDelete();
          },
          error: (error) => {
            this.notificationService.showError('Error al eliminar el producto: ' + error.message);
            this.cancelDelete();
          }
        });
    }
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.productoToDelete = null;
  }

  refresh(): void {
    this.searchTerm = '';
    this.currentPage = 1;
    this.loadProductos();
  }

  handleImageError(event: any): void {
    if (!event.target.dataset.fallback) {
      event.target.dataset.fallback = 'true';
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAxMkMxNi42ODYzIDEyIDEzLjk5OTkgMTQuNjg2MyAxMy45OTk5IDE4QzEzLjk5OTkgMjEuMzEzNyAxNi42ODYzIDI0IDE5Ljk5OTkgMjRDMjMuMzEzNiAyNCAyNiAyMS4zMTM3IDI2IDE4QzI2IDE0LjY4NjMgMjMuMzEzNiAxMiAyMCAxMlpNMjAgMjJDMTcuNzkwOCAyMiAxNiAyMC4yMDkyIDE2IDE4QzE2IDE1Ljc5MDggMTcuNzkwOCAxNCAyMCAxNEMyMi4yMDkyIDE0IDI0IDE1Ljc5MDggMjQgMThDMjQgMjAuMjA5MiAyMi4yMDkyIDIyIDIwIDIyWiIgZmlsbD0iIzlDQTNBRiIvPgo8cGF0aCBkPSJNMTAgMjhIMzBWMjZIMTBWMjhaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo=';
    }
  }

  // Métodos para comunicación con el componente formulario
  onFormSubmitted(): void {
    this.showForm = false;
    this.isEditMode = false;
    this.currentProductId = null;
  }

  onFormCancelled(): void {
    this.showForm = false;
    this.isEditMode = false;
    this.currentProductId = null;
  }

  // Track by function para optimizar performance del ngFor
  trackByProductId(index: number, producto: ProductoFinanciero): string {
    return producto.id;
  }
}