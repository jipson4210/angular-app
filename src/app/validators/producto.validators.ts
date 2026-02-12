import { AbstractControl, ValidationErrors, ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ProductoFinancieroService } from '../services/producto-financiero.service';

export class ProductoValidators {
  
  static idLength(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const value = control.value.toString();
      if (value.length < 3 || value.length > 10) {
        return { idLength: { min: 3, max: 10, actual: value.length } };
      }
      
      return null;
    };
  }

  static nameLength(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const value = control.value.toString();
      if (value.length < 5 || value.length > 100) {
        return { nameLength: { min: 5, max: 100, actual: value.length } };
      }
      
      return null;
    };
  }

  static descriptionLength(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const value = control.value.toString();
      if (value.length < 10 || value.length > 200) {
        return { descriptionLength: { min: 10, max: 200, actual: value.length } };
      }
      
      return null;
    };
  }

  static dateNotPast(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const inputDate = new Date(control.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (inputDate < today) {
        return { dateNotPast: { inputDate: inputDate, today: today } };
      }
      
      return null;
    };
  }

  static revisionDateValidator(releaseDateControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const parent = control.parent;
      if (!parent) return null;
      
      const releaseDateControl = parent.get(releaseDateControlName);
      if (!releaseDateControl || !releaseDateControl.value) return null;
      
      const releaseDate = new Date(releaseDateControl.value);
      const revisionDate = new Date(control.value);
      
      const expectedRevisionDate = new Date(releaseDate);
      expectedRevisionDate.setFullYear(expectedRevisionDate.getFullYear() + 1);
      
      if (revisionDate.getTime() !== expectedRevisionDate.getTime()) {
        return { 
          revisionDate: { 
            expected: expectedRevisionDate.toISOString().split('T')[0], 
            actual: control.value 
          } 
        };
      }
      
      return null;
    };
  }

  static uniqueId(productoService: ProductoFinancieroService, currentId?: string): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }

      // Si estamos editando y el ID es el mismo, no validar
      if (currentId && control.value === currentId) {
        return of(null);
      }

      return productoService.verifyProductId(control.value).pipe(
        map((exists: boolean) => exists ? { uniqueId: true } : null),
        catchError(() => of(null))
      );
    };
  }
}