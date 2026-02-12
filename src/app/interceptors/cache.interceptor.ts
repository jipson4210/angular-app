import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';

// Cache global para las respuestas HTTP
const httpCache = new Map<string, { response: HttpResponse<any>; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  // Solo cachear GET requests
  if (req.method !== 'GET') {
    return next(req);
  }

  const cachedResponse = getFromCache(req.url);
  if (cachedResponse) {
    return of(cachedResponse);
  }

  return next(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        addToCache(req.url, event);
      }
    })
  );
};

function getFromCache(url: string): HttpResponse<any> | null {
  const cached = httpCache.get(url);
  if (!cached) return null;

  const isExpired = Date.now() - cached.timestamp > CACHE_DURATION;
  if (isExpired) {
    httpCache.delete(url);
    return null;
  }

  return cached.response;
}

function addToCache(url: string, response: HttpResponse<any>): void {
  httpCache.set(url, {
    response: response.clone(),
    timestamp: Date.now()
  });
}
