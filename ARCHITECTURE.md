# 📚 Arquitectura y Documentación Técnica

## 🏗️ Arquitectura de la Aplicación

```
┌─────────────────────────────────────────────────────────┐
│                    NAVEGADOR (Frontend)                  │
│  ┌───────────────────────────────────────────────────┐  │
│  │  index.html (UI)                                  │  │
│  │  - 4 Pestañas (Convertir, Redimensionar, etc)   │  │
│  │  - Formularios para entrada                      │  │
│  │  - Área de resultados                            │  │
│  └───────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────┐  │
│  │  script.js (Lógica del Cliente)                  │  │
│  │  - Gestión de formularios                        │  │
│  │  - Llamadas API REST                             │  │
│  │  - Manejo de respuestas                          │  │
│  │  - Control de UI                                 │  │
│  └───────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────┐  │
│  │  styles.css (Presentación)                       │  │
│  │  - Diseño responsive                             │  │
│  │  - Animaciones y transiciones                    │  │
│  │  - Tema moderno y atractivo                      │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↕ HTTP/REST
┌─────────────────────────────────────────────────────────┐
│               SERVIDOR (Backend - Node.js)              │
│  ┌───────────────────────────────────────────────────┐  │
│  │  server.js (Express Application)                 │  │
│  │                                                   │  │
│  │  ┌─────────────────────────────────────────────┐ │  │
│  │  │  Middleware Stack                          │ │  │
│  │  │  - CORS habilitado                         │ │  │
│  │  │  - JSON parser                             │ │  │
│  │  │  - Multer para uploads                     │ │  │
│  │  │  - Static files (public/)                  │ │  │
│  │  └─────────────────────────────────────────────┘ │  │
│  │                                                   │  │
│  │  ┌─────────────────────────────────────────────┐ │  │
│  │  │  API Routes                                │ │  │
│  │  │                                             │ │  │
│  │  │  GET  /api/health                          │ │  │
│  │  │  POST /api/convert                         │ │  │
│  │  │  POST /api/resize                          │ │  │
│  │  │  POST /api/rotate                          │ │  │
│  │  │  POST /api/crop                            │ │  │
│  │  │  GET  /api/info/:filename                  │ │  │
│  │  │  GET  /download/:filename                  │ │  │
│  │  └─────────────────────────────────────────────┘ │  │
│  │                                                   │  │
│  │  ┌─────────────────────────────────────────────┐ │  │
│  │  │  Sharp Image Processing                    │ │  │
│  │  │  - Conversión de formatos                  │ │  │
│  │  │  - Redimensionamiento                      │ │  │
│  │  │  - Rotación                                │ │  │
│  │  │  - Recorte                                 │ │  │
│  │  │  - Extracción de metadata                  │ │  │
│  │  └─────────────────────────────────────────────┘ │  │
│  │                                                   │  │
│  │  ┌─────────────────────────────────────────────┐ │  │
│  │  │  File System (Node.js fs)                  │ │  │
│  │  │  - uploads/ (almacenamiento temporal)      │ │  │
│  │  │  - Limpieza automática                     │ │  │
│  │  └─────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 📊 Flujo de Datos

### Ejemplo: Convertir Imagen a WebP

```
1. Usuario selecciona archivo en formulario
   ↓
2. JavaScript validación básica
   ↓
3. Form data enviado vía POST a /api/convert
   ↓
4. Multer recibe y almacena en uploads/
   ↓
5. Sharp procesa: JPEG → WebP
   ↓
6. Archivo convertido guardado
   ↓
7. Respuesta JSON con estadísticas
   ↓
8. JavaScript muestra resultados y link de descarga
   ↓
9. Usuario descarga archivo
   ↓
10. Servidor elimina automáticamente después de 5s
```

## 🔄 Flujo de Redimensionamiento

```
ENTRADA:
  - Archivo imagen (JPEG, PNG, etc)
  - width: número o null
  - height: número o null
  - fit: 'cover' | 'contain' | 'fill'
  - format: 'webp', 'jpeg', 'png', 'avif'
  - quality: 1-100

PROCESAMIENTO (Sharp):
  sharp(inputPath)
    .resize(width, height, { fit: fit, withoutEnlargement: true })
    .webp({ quality: quality })
    .toFile(outputPath)

SALIDA:
  - Imagen procesada
  - Información de dimensiones
  - Tamaño del archivo
  - Link para descargar
```

## 🎯 Ciclo de Vida de una Solicitud

### POST /api/convert

```javascript
// 1. RECEPCIÓN
POST /api/convert
  Headers: multipart/form-data
  Body: {
    image: <File>,
    format: "webp",
    quality: "80"
  }

// 2. MIDDLEWARE
✓ Multer valida tipo MIME
✓ Multer almacena en uploads/
✓ Express crea req.file

// 3. RUTA
app.post('/api/convert', upload.single('image'), async (req, res) => {

// 4. VALIDACIÓN
if (!req.file) return error

// 5. PROCESAMIENTO
  - Path entrada: req.file.path
  - Path salida: uploads/converted-[timestamp].webp
  - Sharp: conversión + compresión
  - Buffer procesado, no archivo abierto
  - fs: eliminar original (instantáneo, sin EBUSY)

// 6. RESPUESTA
res.json({
  success: true,
  filename: "converted-1708963200000.webp",
  originalSize: 2048000,
  convertedSize: 512000,
  reduction: "75%",
  downloadUrl: "/download/converted-1708963200000.webp"
})

// 7. CLIENTE
  - Mostrar estadísticas
  - Mostrar botón descargar (desactivable)
  - Guardar nombre en currentProcessedFile
  - Limpiar formulario

// 8. CAMBIO DE PESTAÑA O CIERRE
DELETE /api/cleanup/converted-1708963200000.webp
  - Frontend detecta acción del usuario
  - Envía DELETE al backend
  - Backend elimina archivo
  - Frontend oculta sección de resultados

```

## 🏗️ Arquitectura Buffer-Based Innovadora

### Problema Resuelto

En Windows, Sharp mantenía archivos abiertos causando **errores EBUSY** al intentar eliminarlos:

```javascript
// ❌ PROBLEMA (acceso directo a archivo):
let pipeline = sharp(inputPath); // Sharp abre y mantiene el archivo
await pipeline.toFile(outputPath);
await fs.promises.unlink(inputPath); // ERROR: EBUSY - archivo todavía en uso
```

### Solución Implementada

Procesar desde **buffer en memoria** en lugar de desde archivo:

```javascript
// ✅ SOLUCIÓN (buffer-based):
const buffer = await fs.promises.readFile(inputPath); // Lee a memoria
let pipeline = sharp(buffer); // Sharp no abre el archivo original
await pipeline.toFile(outputPath);
await fs.promises.unlink(inputPath); // Funciona perfectamente, sin EBUSY
```

### Patrones de Código

Todos los endpoints (convert, resize, rotate, crop) siguen este patrón:

```javascript
app.post("/api/convert", upload.single("image"), async (req, res) => {
	try {
		const inputPath = req.file.path; // Ruta del archivo subido
		const outputPath = path.join(uploadDir, outputFilename);

		// 1. LEER A BUFFER
		const buffer = await fs.promises.readFile(inputPath);

		// 2. PROCESAR DESDE BUFFER
		let pipeline = sharp(buffer).webp({ quality: parseInt(quality) });
		await pipeline.toFile(outputPath);

		// 3. ELIMINAR ORIGINAL (sin esperas, sin reintentos)
		await fs.promises.unlink(inputPath);

		// 4. RESPONDER CON INFO DEL ARCHIVO
		res.json({
			success: true,
			filename: outputFilename,
			// ... más detalles
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});
```

**Ventajas:**

- ✅ Sharp nunca bloquea archivos
- ✅ Eliminación instantánea
- ✅ Compatible con Windows, Linux, macOS
- ✅ Sin necesidad de reintentos o delays
- ✅ Mejor rendimiento
- ✅ Código más simple y predecible

## 📝 Detalles de Implementación

### Sharp Options

```javascript
// WebP
.webp({ quality: 80 })

// JPEG
.jpeg({ quality: 80 })

// PNG
.png()

// AVIF
.avif({ quality: 80 })

// Resize
.resize(width, height, {
  fit: 'cover',        // Rellena, recorta si necesario
  // 'contain'        // Encaja dentro, mantiene relación
  // 'fill'           // Estira/encoge exactamente
  // 'inside'         // Mantiene relación, cabe dentro
  // 'outside'        // Mantiene relación, cubre área
  withoutEnlargement: true  // No ampliar imágenes pequeñas
})

// Rotate
.rotate(90)       // Gira 90 grados

// Extract (Crop)
.extract({
  left: 10,
  top: 10,
  width: 100,
  height: 100
})
```

### Estructura Multer

```javascript
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		// Define carpeta: uploads/
		cb(null, uploadDir);
	},
	filename: (req, file, cb) => {
		// Define nombre: [timestamp]-[random].ext
		const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
		cb(null, uniqueSuffix + path.extname(file.originalname));
	},
});

const upload = multer({
	storage: storage,
	limits: { fileSize: 50 * 1024 * 1024 }, // 50MB máximo
	fileFilter: (req, file, cb) => {
		// Solo imágenes
		const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
		if (allowedMimes.includes(file.mimetype)) {
			cb(null, true);
		} else {
			cb(new Error("Solo se permiten imágenes"));
		}
	},
});
```

## 🧹 Endpoint de Limpieza Automática

### DELETE /api/cleanup/:filename

Nuevo endpoint que permite al frontend eliminar archivos procesados bajo demanda:

```javascript
app.delete("/api/cleanup/:filename", async (req, res) => {
	try {
		const filePath = path.join(uploadDir, req.params.filename);

		// Validación de seguridad: evitar acceso fuera de uploads/
		if (!filePath.startsWith(uploadDir)) {
			return res.status(400).json({ error: "Acceso denegado" });
		}

		if (!fs.existsSync(filePath)) {
			return res.status(404).json({ error: "Archivo no encontrado" });
		}

		// Eliminar archivo
		await fs.promises.unlink(filePath);
		console.log(`✓ Archivo limpiado: ${req.params.filename}`);

		res.json({ success: true, message: "Archivo eliminado" });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});
```

### Flujo de Integración Frontend-Backend

```javascript
// En script.js - Frontend
let currentProcessedFile = null; // Rastrear archivo actual

function showResults(html, filename = null) {
	resultContent.innerHTML = html;
	resultsSection.style.display = "block";
	currentProcessedFile = filename; // Guardar para limpiar después
}

async function deleteProcessedFile() {
	if (!currentProcessedFile) return;

	try {
		// Enviar DELETE al backend
		await fetch(`${API_BASE}/cleanup/${currentProcessedFile}`, {
			method: "DELETE",
		});
		console.log(`✓ Archivo limpiado: ${currentProcessedFile}`);
	} catch (error) {
		console.warn(`⚠ No se pudo limpiar: ${error.message}`);
	}

	currentProcessedFile = null;
	resultsSection.style.display = "none"; // Ocultar resultados
}

// Llamadas automáticas a deleteProcessedFile():
// 1. Cuando usuario cambia de pestaña
// 2. Cuando usuario cierra sección de resultados
// 3. Cuando sube nueva imagen
```

### Ventajas

- 🧹 **Sin acumulación de archivos**: Solo existen mientras se necesiten
- ⚡ **Bajo demanda**: No hay limpiezas programadas innecesarias
- 🎯 **Determinístico**: Usuario sabe cuándo se eliminan sus archivos
- 🔒 **Seguro**: Validación de acceso por ruta

## 🔐 Seguridad Implementada

1. **Validación de Tipo de Archivo**
   - Solo MIME types de imagen permitidos
   - Extensiones validadas

2. **Límite de Tamaño**
   - 50MB máximo por archivo
   - Previene ataques de denegación de servicio

3. **Nombres de Archivo Únicos**
   - Timestamp + número aleatorio
   - Previene sobrescrituras y colisiones

4. **Limpieza Automática Inteligente**
   - Elimina archivos automáticamente al cambiar de pestaña
   - Elimina archivos al cerrar resultados
   - Elimina archivo anterior al subir nueva imagen
   - No acumula residuos en el servidor

5. **Botones de Descarga Protegidos**
   - Se desactivan después de la primera descarga
   - Cambio visual para indicar desactivación
   - Evita múltiples descargas del mismo archivo

6. **CORS Habilitado**
   - Permite acceso desde navegador

7. **Validación de Parámetros**
   - Controladores validan todos los inputs
   - Manejo de errores robusto
   - Path traversal prevention en cleanup

## 📈 Posibles Mejoras Futuras

```javascript
// 1. BaseD de datos para historial
const db = require("mongoDB");
// Guardar historial de conversiones por usuario

// 2. Autenticación
const jwt = require("jsonwebtoken");
// Proteger endpoints

// 3. Rate Limiting
const rateLimit = require("express-rate-limit");
// Limitar solicitudes por IP

// 4. Caché
const redis = require("redis");
// Cachear imágenes procesadas frecuentes

// 5. Procesamiento en Cola
const bull = require("bull");
// Procesar imágenes grandes en background

// 6. S3 Storage
const aws = require("aws-sdk");
// Almacenar en la nube en lugar de local

// 7. WebSockets
const socket = require("socket.io");
// Notificaciones en tiempo real
```

## 🧪 Ejemplos de Prueba

### Convertir con cURL

```bash
curl -X POST http://localhost:3000/api/convert \
  -F "image=@imagen.jpg" \
  -F "format=webp" \
  -F "quality=80"
```

### Redimensionar con cURL

```bash
curl -X POST http://localhost:3000/api/resize \
  -F "image=@imagen.jpg" \
  -F "width=800" \
  -F "height=600" \
  -F "fit=cover" \
  -F "format=webp" \
  -F "quality=80"
```

### Con JavaScript/Fetch

```javascript
const formData = new FormData();
formData.append("image", fileInput.files[0]);
formData.append("format", "webp");
formData.append("quality", "80");

const response = await fetch("/api/convert", {
	method: "POST",
	body: formData,
});

const data = await response.json();
console.log(data);
```

## 📊 Monitoreo y Logs

El servidor genera logs con:

- Puerto donde está escuchando
- Ruta del directorio de uploads
- Errores de procesamiento
- Errores de HTTP

```
🚀 Servidor activo en http://localhost:3000
📁 Directorio de uploads: C:\projects\testin.ai\uploads
```

---

**Documentación versión**: 1.0.0  
**Última actualización**: Febrero 2024
