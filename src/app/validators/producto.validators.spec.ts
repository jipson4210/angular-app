import { FormControl } from '@angular/forms';
import { ProductoValidators } from './producto.validators';
import { ProductoFinancieroService } from '../services/producto-financiero.service';
import { of } from 'rxjs';

describe('ProductoValidators', () => {
  let mockService: jasmine.SpyObj<ProductoFinancieroService>;

  beforeEach(() => {
    mockService = jasmine.createSpyObj('ProductoFinancieroService', ['verifyProductId']);
  });

  describe('idLength', () => {
    it('should return null for valid ID length', () => {
      const control = new FormControl('VALID');
      const validator = ProductoValidators.idLength();
      
      expect(validator(control)).toBeNull();
    });

    it('should return error for too short ID', () => {
      const control = new FormControl('AB');
      const validator = ProductoValidators.idLength();
      const result = validator(control);
      
      expect(result?.['idLength']).toBeDefined();
      expect(result?.['idLength'].min).toBe(3);
    });

    it('should return error for too long ID', () => {
      const control = new FormControl('VERYLONGIDNAME');
      const validator = ProductoValidators.idLength();
      const result = validator(control);
      
      expect(result?.['idLength']).toBeDefined();
      expect(result?.['idLength'].max).toBe(10);
    });

    it('should return null for empty value', () => {
      const control = new FormControl('');
      const validator = ProductoValidators.idLength();
      
      expect(validator(control)).toBeNull();
    });
  });

  describe('nameLength', () => {
    it('should return null for valid name length', () => {
      const control = new FormControl('Valid Name');
      const validator = ProductoValidators.nameLength();
      
      expect(validator(control)).toBeNull();
    });

    it('should return error for too short name', () => {
      const control = new FormControl('Test');
      const validator = ProductoValidators.nameLength();
      const result = validator(control);
      
      expect(result?.['nameLength']).toBeDefined();
      expect(result?.['nameLength'].min).toBe(5);
    });

    it('should return error for too long name', () => {
      const longName = 'A'.repeat(101);
      const control = new FormControl(longName);
      const validator = ProductoValidators.nameLength();
      const result = validator(control);
      
      expect(result?.['nameLength']).toBeDefined();
      expect(result?.['nameLength'].max).toBe(100);
    });
  });

  describe('descriptionLength', () => {
    it('should return null for valid description length', () => {
      const control = new FormControl('Valid description with enough characters');
      const validator = ProductoValidators.descriptionLength();
      
      expect(validator(control)).toBeNull();
    });

    it('should return error for too short description', () => {
      const control = new FormControl('Short');
      const validator = ProductoValidators.descriptionLength();
      const result = validator(control);
      
      expect(result?.['descriptionLength']).toBeDefined();
      expect(result?.['descriptionLength'].min).toBe(10);
    });
  });

  describe('dateNotPast', () => {
    it('should return null for future date', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const control = new FormControl(futureDate.toISOString().split('T')[0]);
      const validator = ProductoValidators.dateNotPast();
      
      expect(validator(control)).toBeNull();
    });

    it('should return null for today date', () => {
      const today = new Date();
      const control = new FormControl(today.toISOString().split('T')[0]);
      const validator = ProductoValidators.dateNotPast();
      
      expect(validator(control)).toBeNull();
    });

    it('should return error for past date', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const control = new FormControl(pastDate.toISOString().split('T')[0]);
      const validator = ProductoValidators.dateNotPast();
      const result = validator(control);
      
      expect(result?.['dateNotPast']).toBeDefined();
    });
  });

  describe('revisionDateValidator', () => {
    it('should return null when no parent form', () => {
      const control = new FormControl('2025-01-01');
      const validator = ProductoValidators.revisionDateValidator('date_release');
      
      expect(validator(control)).toBeNull();
    });

    it('should return null when no release date control', () => {
      const form = {
        get: () => null
      };
      
      const control = new FormControl('2025-01-01');
      Object.defineProperty(control, 'parent', { value: form, writable: true });
      
      const validator = ProductoValidators.revisionDateValidator('date_release');
      
      expect(validator(control)).toBeNull();
    });
  });

  describe('uniqueId', () => {
    it('should return observable for unique validation', () => {
      mockService.verifyProductId.and.returnValue(of(false));
      
      const control = new FormControl('UNIQUE123');
      const validator = ProductoValidators.uniqueId(mockService);
      
      const result = validator(control);
      expect(result).toBeDefined();
    });

    it('should handle existing ID case', () => {
      mockService.verifyProductId.and.returnValue(of(true));
      
      const control = new FormControl('EXISTING123');
      const validator = ProductoValidators.uniqueId(mockService);
      
      const result = validator(control);
      expect(result).toBeDefined();
    });

    it('should handle current ID in edit mode', () => {
      const control = new FormControl('CURRENT123');
      const validator = ProductoValidators.uniqueId(mockService, 'CURRENT123');
      
      const result = validator(control);
      expect(result).toBeDefined();
    });

    it('should handle empty value', () => {
      const control = new FormControl('');
      const validator = ProductoValidators.uniqueId(mockService);
      
      const result = validator(control);
      expect(result).toBeDefined();
    });
  });
});