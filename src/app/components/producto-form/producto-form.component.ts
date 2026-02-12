import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductoFinancieroService } from '../../services/producto-financiero.service';
import { NotificationService } from '../../services/notification.service';
import { ProductoFinanciero } from '../../models/producto-financiero.interface';
import { ProductoValidators } from '../../validators/producto.validators';

@Component({
  selector: 'app-producto-form',
  templateUrl: './producto-form.component.html',
  styleUrls: ['./producto-form.component.css']
})
export class ProductoFormComponent implements OnInit, OnDestroy, OnChanges {
  @Input() editMode: boolean = false;
  @Input() productId: string | null = null;
  @Output() formSubmitted = new EventEmitter<void>();
  @Output() formCancelled = new EventEmitter<void>();

  productoForm!: FormGroup;
  isEditMode = false;
  isLoading = false;
  currentProductId: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoFinancieroService,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    // Solo usar las rutas si no estamos en modo embebido
    if (!this.editMode && !this.productId) {
      this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
        if (params['id']) {
          this.isEditMode = true;
          this.currentProductId = params['id'];
          this.loadProduct(params['id']);
        }
      });
    }

    this.setupDateValidation();
  }

  ngOnChanges(): void {
    if (this.editMode && this.productId) {
      this.isEditMode = true;
      this.currentProductId = this.productId;
      this.loadProduct(this.productId);
    } else if (!this.editMode) {
      this.isEditMode = false;
      this.currentProductId = null;
      this.productoForm.reset();
      this.productoForm.get('id')?.enable();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.productoForm = this.fb.group({
      id: ['', [
        Validators.required,
        ProductoValidators.idLength()
      ]],
      name: ['', [
        Validators.required,
        ProductoValidators.nameLength()
      ]],
      description: ['', [
        Validators.required,
        ProductoValidators.descriptionLength()
      ]],
      logo: ['', Validators.required],
      date_release: ['', [
        Validators.required,
        ProductoValidators.dateNotPast()
      ]],
      date_revision: ['', [
        Validators.required,
        ProductoValidators.revisionDateValidator('date_release')
      ]]
    });
  }

  private setupDateValidation(): void {
    // Escuchar cambios en la fecha de liberación para actualizar automáticamente la fecha de revisión
    this.productoForm.get('date_release')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(releaseDate => {
        if (releaseDate) {
          const revisionDate = new Date(releaseDate);
          revisionDate.setFullYear(revisionDate.getFullYear() + 1);
          
          this.productoForm.patchValue({
            date_revision: revisionDate.toISOString().split('T')[0]
          }, { emitEvent: false });
        }
      });
  }

  private loadProduct(id: string): void {
    this.isLoading = true;
    
    this.productoService.getProductos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (productos) => {
          const producto = productos.find(p => p.id === id);
          if (producto) {
            this.productoForm.patchValue({
              id: producto.id,
              name: producto.name,
              description: producto.description,
              logo: producto.logo,
              date_release: producto.date_release,
              date_revision: producto.date_revision
            });
            
            // Deshabilitar el campo ID en modo edición
            this.productoForm.get('id')?.disable();
          } else {
            this.notificationService.showError('Producto no encontrado');
            this.router.navigate(['/productos']);
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.notificationService.showError('Error al cargar el producto: ' + error.message);
          this.isLoading = false;
        }
      });
  }

  onSubmit(): void {
    if (this.productoForm.valid) {
      this.isLoading = true;
      const formValue = this.productoForm.value;
      
      // En modo edición, agregar el ID desde el currentProductId
      if (this.isEditMode && this.currentProductId) {
        formValue.id = this.currentProductId;
      }

      const producto: ProductoFinanciero = formValue;

      const operation = this.isEditMode 
        ? this.productoService.updateProducto(producto)
        : this.productoService.createProducto(producto);

      operation.pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          const message = this.isEditMode 
            ? 'Producto actualizado exitosamente' 
            : 'Producto creado exitosamente';
          
          this.notificationService.showSuccess(message);
          
          // Si estamos en modo embebido, emitir evento
          if (this.editMode !== undefined || this.productId !== undefined) {
            this.formSubmitted.emit();
          } else {
            // Si no, navegar como antes
            this.router.navigate(['/productos']);
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.notificationService.showError('Error al guardar el producto: ' + error.message);
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onReset(): void {
    if (this.isEditMode && this.currentProductId) {
      this.loadProduct(this.currentProductId);
    } else {
      this.productoForm.reset();
      this.productoForm.get('id')?.enable();
    }
  }

  onCancel(): void {
    // Si estamos en modo embebido, emitir evento
    if (this.editMode !== undefined || this.productId !== undefined) {
      this.formCancelled.emit();
    } else {
      // Si no, navegar como antes
      this.router.navigate(['/productos']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.productoForm.controls).forEach(key => {
      const control = this.productoForm.get(key);
      control?.markAsTouched();
    });
  }

  // Getters para facilitar el acceso a los controles en el template
  get id() { return this.productoForm.get('id'); }
  get name() { return this.productoForm.get('name'); }
  get description() { return this.productoForm.get('description'); }
  get logo() { return this.productoForm.get('logo'); }
  get dateRelease() { return this.productoForm.get('date_release'); }
  get dateRevision() { return this.productoForm.get('date_revision'); }

  // Métodos para obtener mensajes de error
  getErrorMessage(controlName: string): string {
    const control = this.productoForm.get(controlName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return 'Este campo es requerido';
      }
      
      switch (controlName) {
        case 'id':
          if (control.errors['idLength']) {
            return 'El ID debe tener entre 3 y 10 caracteres';
          }
          if (control.errors['uniqueId']) {
            return 'Este ID ya existe';
          }
          break;
          
        case 'name':
          if (control.errors['nameLength']) {
            return 'El nombre debe tener entre 5 y 100 caracteres';
          }
          break;
          
        case 'description':
          if (control.errors['descriptionLength']) {
            return 'La descripción debe tener entre 10 y 200 caracteres';
          }
          break;
          
        case 'date_release':
          if (control.errors['dateNotPast']) {
            return 'La fecha debe ser igual o mayor a la fecha actual';
          }
          break;
          
        case 'date_revision':
          if (control.errors['revisionDate']) {
            return 'La fecha de revisión debe ser exactamente un año posterior a la fecha de liberación';
          }
          break;
      }
    }
    return '';
  }

  hasError(controlName: string): boolean {
    const control = this.productoForm.get(controlName);
    return !!(control?.errors && control.touched);
  }
}