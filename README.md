
## Estructura del Proyecto

```
src/
├── app/
│   ├── components/          # Componentes reutilizables
│   │   ├── confirm-modal/   # Modal de confirmación
│   │   ├── loading/         # Componente de carga
│   │   ├── notification/    # Sistema de notificaciones
│   │   └── producto-*/      # Componentes de productos
│   ├── features/            # Módulos por funcionalidad
│   │   └── productos/       # Módulo productos con lazy loading
│   ├── interceptors/        # HTTP Interceptors
│   ├── models/             # Interfaces y modelos
│   ├── services/           # Servicios de la aplicación
│   └── strategies/         # Estrategias de preloading
├── assets/                 # Assets estáticos e iconos PWA
├── styles.css             # Estilos globales responsivos
└── manifest.webmanifest   # Configuración PWA
```
## Instalar dependencias:

 cd /productos-bancarios
 
 npm install


##  Scripts Disponibles

```json
{
  "start": "ng serve",
  "build": "ng build",
  "build:prod": "ng build --configuration production",
  "test": "ng test",
  "test:coverage": "ng test --code-coverage",
  "serve:prod": "python3 -m http.server 4200 --directory dist/banco-productos"
}
```


## 👥 Autor

**Jose Montalban** - *Desarrollador*

