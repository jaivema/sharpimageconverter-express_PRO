# Image Converter Pro

Una aplicación web moderna para convertir, redimensionar, rotar y recortar imágenes con una interfaz intuitiva y potente backend basado en Express.

## 🚀 Características

✨ **Convertir Formatos**: Convierte imágenes entre múltiples formatos (JPEG, PNG, WebP, AVIF)  
📐 **Redimensionar**: Ajusta las dimensiones manteniendo proporciones o forzando tamaños específicos  
🔁 **Rotar**: Gira las imágenes 90°, 180°, 270° o -90°  
✂️ **Recortar**: Extrae regiones específicas de tus imágenes  
⚡ **Optimización Automática**: Compresión automática para web  
🎨 **Interfaz Moderna**: Diseño responsive y atractivo  
📊 **Estadísticas**: Información detallada del procesamiento

## 📋 Requisitos

- Node.js (v14 o superior)
- npm

## 🔧 Instalación

1. **Instalar dependencias**:

```bash
npm install
```

2. **Iniciar el servidor**:

```bash
npm start
```

El servidor estará disponible en `http://localhost:3000`

### Desarrollo con Hot Reload

Para desarrollo con reinicio automático:

```bash
npm run dev
```

## 📱 Uso

1. Abre el navegador y accede a `http://localhost:3000`
2. Selecciona la operación deseada (Convertir, Redimensionar, Rotar, Recortar)
3. Sube tu imagen
4. Configura los parámetros según lo necesites
5. Haz clic en el botón de proceso
6. Descarga la imagen procesada

## 🌐 Despliegue en GitHub Pages

La rama **`github-pages`** publica el contenido de **`public/`** como sitio estático mediante **GitHub Actions** (workflow `.github/workflows/deploy-pages.yml`).

- En esta rama, `public/script.js` procesa las imágenes **en el navegador** (Canvas). GitHub Pages no ejecuta Node ni Sharp.
- Cada **push a `github-pages`** dispara el despliegue.

### Activar Pages

1. En el repositorio: **Settings** → **Pages** → **Build and deployment** → **Source: GitHub Actions**.
2. Asegúrate de que la rama **`github-pages`** está en GitHub y espera a que el workflow **Deploy GitHub Pages** termine.
3. La URL del proyecto suele ser `https://<usuario>.github.io/<repositorio>/`.

`server.js` y la API REST siguen en el repositorio para quien quiera usar **Sharp en local** con `npm start`; la UI desplegada en Pages **no** las usa.

**Limitaciones en el cliente:** los GIF usan solo el primer fotograma; **AVIF** depende del soporte del navegador.

## 🏗️ Estructura del Proyecto

```
testin.ai/
├── server.js                 # Servidor Express principal
├── package.json             # Dependencias y scripts
├── public/
│   ├── index.html          # Interfaz UI
│   ├── script.js           # Lógica del cliente
│   └── styles.css          # Estilos CSS
└── uploads/                # Directorio temporal para imágenes
```

## 📡 API REST Endpoints

### Sistema

- `GET /api/health` - Verificar estado del servidor

### Conversión

- `POST /api/convert` - Convertir imagen a otro formato
  - Parámetros: `format`, `quality`

### Redimensionamiento

- `POST /api/resize` - Redimensionar imagen
  - Parámetros: `width`, `height`, `fit`, `format`, `quality`

### Rotación

- `POST /api/rotate` - Rotar imagen
  - Parámetros: `angle`, `format`, `quality`

### Recorte

- `POST /api/crop` - Recortar imagen
  - Parámetros: `left`, `top`, `width`, `height`, `format`, `quality`

### Descargas

- `GET /download/:filename` - Descargar imagen procesada

### Limpieza

- `DELETE /api/cleanup/:filename` - Eliminar archivo procesado

## 🎯 Parámetros Soportados

### Formatos

- `webp` - WebP (recomendado para web)
- `jpeg` - JPEG
- `png` - PNG
- `avif` - AVIF

### Modos de Ajuste (resize)

- `cover` - Rellena el área manteniendo proporciones
- `contain` - Encaja dentro del área manteniendo proporciones
- `fill` - Estira/encoge para llenar exactamente

### Ángulos de Rotación

- `90` - 90 grados a la derecha
- `180` - 180 grados
- `270` - 270 grados a la derecha
- `-90` - 90 grados a la izquierda

## 🏗️ Arquitectura Técnica

### Procesamiento de Imágenes (Buffer-Based)

La aplicación utiliza una arquitectura innovadora donde Sharp procesa imágenes desde **buffers en memoria** en lugar de directamente desde archivos. Esto proporciona:

- ✅ **Sin bloqueos de archivo**: Sharp nunca mantiene abiertos los archivos originales
- ✅ **Sin errores EBUSY**: Compatibilidad perfecta con Windows
- ✅ **Eliminación inmediata**: Los archivos se pueden eliminar sin esperas ni reintentos
- ✅ **Mejor rendimiento**: Menos overhead del sistema de archivos

```javascript
// Patrón de procesamiento:
const buffer = await fs.promises.readFile(inputPath);
let pipeline = sharp(buffer); // Procesa desde memoria
await pipeline.toFile(outputPath);
await fs.promises.unlink(inputPath); // Eliminación instantánea
```

### Flujo de Limpieza Automática

```
Usuario abre pestaña
    ↓
Procesa imagen (convert/resize/rotar/crop)
    ↓
Ve resultados + botón descargar
    ↓
Cambia de pestaña o cierra resultados
    ↓
autoDeleteProcessedFile() se ejecuta
    ↓
Envía DELETE /api/cleanup/:filename
    ↓
Archivo se elimina del servidor
    ↓
Sección de resultados se cierra automáticamente
```

Las variables de entorno se pueden configurar en un archivo `.env`:

```env
PORT=3000
NODE_ENV=development
```

## 🔐 Seguridad y Limpieza

- **Limpieza Inteligente Automática**: Los archivos se eliminan automáticamente cuando:
  - El usuario cambia de pestaña
  - El usuario cierra la sección de resultados
  - Se sube una nueva imagen
- **Límite de tamaño**: 50MB máximo por imagen
- **Validación MIME**: Solo acepta formatos de imagen válidos (JPEG, PNG, WebP, GIF)
- **CORS habilitado**: Control de acceso seguro
- **Botones de descarga inteligentes**: Se desactivan tras la primera descarga para evitar errores

## 📦 Dependencias Principales

- **Express** - Framework web
- **Sharp** - Procesamiento de imágenes
- **Multer** - Manejo de uploads
- **CORS** - Control de acceso

## 📝 Ejemplo de Uso con cURL

```bash
# Convertir a WebP
curl -X POST http://localhost:3000/api/convert \
  -F "image=@imagen.jpg" \
  -F "format=webp" \
  -F "quality=80"

# Redimensionar
curl -X POST http://localhost:3000/api/resize \
  -F "image=@imagen.jpg" \
  -F "width=800" \
  -F "height=600" \
  -F "fit=cover"

# Rotar
curl -X POST http://localhost:3000/api/rotate \
  -F "image=@imagen.jpg" \
  -F "angle=90"

# Recortar
curl -X POST http://localhost:3000/api/crop \
  -F "image=@imagen.jpg" \
  -F "left=10" \
  -F "top=10" \
  -F "width=100" \
  -F "height=100"
```

## 🐛 Troubleshooting

**Error: "Cannot find module 'express'"**

```bash
npm install
```

**Puerto 3000 ya está en uso**

```bash
# Cambiar puerto con variable de entorno
PORT=3001 npm start
```

**CORS Error en el navegador**

- Asegúrate de que el servidor está corriendo en la misma máquina
- Verifica que usas `http://localhost:3000` (no IP externa si no está configurado)

## 📄 Licencia

MIT

## 👨‍💻 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para reportar bugs o solicitar features, por favor abre un issue en el repositorio.

---

**Última actualización**: Febrero 2024  
**Versión**: 1.0.0
