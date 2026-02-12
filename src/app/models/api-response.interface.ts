export interface ApiResponse<T> {
  data?: T;
  message?: string;
  success: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
}