# 📋 Referencia Rápida de Comandos

## 🚀 COMANDOS PRINCIPALES

### Instalar y Ejecutar

```bash
npm install          # Instalar dependencias
npm start            # Iniciar servidor (producción)
npm run dev          # Iniciar con hot reload (desarrollo)
```

### Con Puerto Personalizado

```bash
PORT=3001 npm start  # Usar puerto 3001 en lugar de 3000
```

### Verificación

```bash
node --version       # Ver versión de Node.js
npm --version        # Ver versión de npm
npm list             # Ver dependencias instaladas
```

---

## 🧪 EJEMPLOS CON CURL

### Convertir a WebP

```bash
curl -X POST http://localhost:3000/api/convert \
  -F "image=@imagen.jpg" \
  -F "format=webp" \
  -F "quality=80"
```

### Redimensionar

```bash
curl -X POST http://localhost:3000/api/resize \
  -F "image=@imagen.jpg" \
  -F "width=800" \
  -F "height=600" \
  -F "fit=cover" \
  -F "format=webp"
```

### Rotar

```bash
curl -X POST http://localhost:3000/api/rotate \
  -F "image=@imagen.jpg" \
  -F "angle=90" \
  -F "format=webp"
```

### Recortar

```bash
curl -X POST http://localhost:3000/api/crop \
  -F "image=@imagen.jpg" \
  -F "left=10" \
  -F "top=10" \
  -F "width=200" \
  -F "height=200"
```

### Verificar Estado

```bash
curl http://localhost:3000/api/health
```

---

## 🔧 SOLUCIÓN RÁPIDA DE PROBLEMAS

### Puerto 3000 en uso

```bash
# Cambiar puerto
PORT=3001 npm start

# O matar proceso en Windows:
netstat -ano | findstr :3000  # Ver procesov
taskkill /PID <PID> /F        # Matar proceso
```

### Limpiar y reinstalar

```bash
rmdir /s node_modules          # Eliminar
del package-lock.json          # Eliminar
npm install                    # Reinstalar
```

### Ver logs del servidor

```bash
# En desarrollo con nodemon verás cambios automáticos
npm run dev                    # Reinicia al cambiar código
```

---

## 💾 VARIABLES DE ENTORNO (.env)

```env
PORT=3000                      # Puerto del servidor
NODE_ENV=development           # Entorno (development/production)
```

---

## 📁 ESTRUCTURA DE DIRECTORIOS

```
testin.ai/
├── server.js                 # Backend (EDITAR AQUÍ para API)
├── public/
│   ├── index.html           # Frontend (EDITAR AQUÍ para UI)
│   ├── script.js            # Lógica cliente (EDITAR AQUÍ)
│   └── styles.css           # Estilos (EDITAR AQUÍ para diseño)
├── uploads/                 # Imágenes temporales (NO EDITAR)
├── node_modules/            # Dependencias (NO EDITAR)
└── package.json             # Configuración (NO TOCAR)
```

---

## 🎯 FORMATOS SOPORTADOS

### Entrada (todos)

- JPEG / JPG
- PNG
- WebP
- GIF

### Salida (elegibles)

- WebP (recomendado)
- JPEG
- PNG
- AVIF

---

## 📊 PARÁMETROS DE API

### Convertir

```
POST /api/convert
- image: archivo (requerido)
- format: webp|jpeg|png|avif (default: webp)
- quality: 1-100 (default: 80)
```

### Redimensionar

```
POST /api/resize
- image: archivo (requerido)
- width: número (píxeles)
- height: número (píxeles)
- fit: cover|contain|fill (default: cover)
- format: webp|jpeg|png (default: webp)
- quality: 1-100 (default: 80)
```

### Rotar

```
POST /api/rotate
- image: archivo (requerido)
- angle: 90|180|270|-90 (default: 90)
- format: webp|jpeg|png (default: webp)
- quality: 1-100 (default: 80)
```

### Recortar

```
POST /api/crop
- image: archivo (requerido)
- left: número (default: 0)
- top: número (default: 0)
- width: número (requerido)
- height: número (requerido)
- format: webp|jpeg|png (default: webp)
- quality: 1-100 (default: 80)
```

### Obtener Info

```
GET /api/info/:filename
- filename: nombre del archivo
```

### Descargar

```
GET /download/:filename
- filename: nombre del archivo
```

---

## 🖥️ COMANDOS EN VS CODE

### Abrir terminal integrada

```
Ctrl + `
```

### Dividir terminal

```
Ctrl + Shift + \
```

### Ejecutar en la terminal

```
Ctrl + Alt + N (si tienes la extensión Code Runner)
```

---

## 🌐 URLs PRINCIPALES

```
Frontend        http://localhost:3000
API Base        http://localhost:3000/api
Health Check    http://localhost:3000/api/health
```

---

## 📝 NOTAS IMPORTANTES

✅ Las imágenes se eliminan automáticamente después de descarga
✅ Máximo tamaño: 50MB por archivo
✅ Los nombres de archivo se generan con timestamp
✅ No se guardan permanentemente en el servidor
✅ CORS está habilitado para desarrollo local

---

## 🆘 ERRORES COMUNES

| Error                               | Solución                  |
| ----------------------------------- | ------------------------- |
| Cannot find module 'express'        | `npm install`             |
| EADDRINUSE: port 3000 in use        | `PORT=3001 npm start`     |
| ENOENT: no such directory 'uploads' | Crear: `mkdir uploads`    |
| CORS error                          | Usa http://localhost:3000 |
| Imágenes no se procesan             | Verifica permisos carpeta |

---

## 📚 DOCUMENTOS DE REFERENCIA

- **00_INICIO_AQUI.md** - Resumen del proyecto
- **QUICKSTART.md** - 3 pasos para empezar
- **GUIDE.md** - Guía completa de usuario
- **ARCHITECTURE.md** - Detalles técnicos
- **README.md** - Documentación API
- **Este archivo** - Referencia rápida

---

## 🚀 PRÓXIMAS MEJORAS

```javascript
// Para agregar nuevas características:

1. Database (MongoDB)
   npm install mongoose

2. Autenticación (JWT)
   npm install jsonwebtoken

3. Rate Limiting
   npm install express-rate-limit

4. Tests (Jest)
   npm install --save-dev jest

5. Linting (ESLint)
   npm install --save-dev eslint
```

---

**Última actualización**: Febrero 2024
**Versión**: 1.0.0
**Status**: ✅ Operativo
