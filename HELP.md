# 🆘 CENTRO DE AYUDA Y SOPORTE

## ❓ Preguntas Frecuentes (FAQ)

### ¿Cómo instalo la aplicación?

```bash
cd d:\repo_JS\testin.ai
npm install
npm start
```

### ¿Qué navegadores soporta?

- ✅ Chrome, Edge (modernos)
- ✅ Firefox (moderno)
- ✅ Safari (macOS/iOS)
- ✅ Cualquier navegador moderno con ES6

### ¿Puedo procesar imágenes muy grandes?

Máximo 50MB por archivo. Puedes cambiar el límite en `server.js` línea ~40.

### ¿Se guardan las imágenes en el servidor?

No. Se eliminan automáticamente después de 5 segundos de descargar.

### ¿Qué formatos soporta?

**Entrada**: JPEG, PNG, WebP, GIF
**Salida**: WebP, JPEG, PNG, AVIF

### ¿Puedo usar esto en producción?

Sí, es production-ready. Pero considera:

- Agregar base de datos
- Configurar autenticación
- Usar almacenamiento en nube (AWS S3)
- Configurar rate limiting
- Añadir tests

---

## 🔧 PROBLEMAS COMUNES Y SOLUCIONES

### ❌ "Cannot find module 'express'"

**Causa**: Las dependencias no están instaladas
**Solución**:

```bash
npm install
```

### ❌ "EADDRINUSE: address already in use :::3000"

**Causa**: El puerto 3000 ya está ocupado
**Soluciones**:

```bash
# Opción 1: Usar otro puerto
PORT=3001 npm start

# Opción 2: Encontrar y matar el proceso (Windows PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Opción 3: En Windows CMD
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### ❌ "ENOENT: no such file or directory 'uploads'"

**Causa**: La carpeta no fue creada
**Solución**:

```bash
mkdir uploads
npm start
```

### ❌ CORS Error en la consola del navegador

**Causa**: Usando URL incorrecta
**Solución**:

- Usa `http://localhost:3000` (NO uso de IP externa)
- Verifica que el servidor está ejecutándose

### ❌ Las imágenes no se procesan / Error 500

**Causa**: Posibles problemas con permisos
**Soluciones**:

1. Verifica permisos en carpeta `uploads/`:

   ```bash
   attrib -R d:\repo_JS\testin.ai\uploads\
   ```

2. Recarga la página (Ctrl + F5)

3. Abre consola del navegador (F12) y ve los errores

4. Reinicia el servidor:
   ```bash
   # Ctrl+C para detener
   npm start
   ```

### ❌ "Servidor no disponible" al abrir la página

**Causa**: El servidor no está corriendo
**Solución**:

```bash
npm start
```

Deberías ver:

```
🚀 Servidor activo en http://localhost:3000
📁 Directorio de uploads: ...
```

### ❌ El archivo descargado está corrupto

**Causa**: Error durante procesamiento o descarga
**Soluciones**:

1. Intenta con una imagen diferente
2. Verifica que la imagen original es válida
3. Reduce las dimensiones si es redimencionamiento
4. Prueba con calidad más baja

### ❌ Cambios en el código pero el servidor no se actualiza

**Causa**: Necesitas reiniciar manualmente
**Soluciones**:

Opción 1 - Reiniciar manual:

```bash
# Presiona Ctrl+C
npm start
```

Opción 2 - Usar hot reload (desarrollo):

```bash
npm run dev
```

---

## 📞 OBTENER AYUDA

### 1️⃣ Revisar la Documentación

- **00_INICIO_AQUI.md** - Visión general
- **QUICKSTART.md** - Pasos básicos
- **GUIDE.md** - Guía completa (recomendado)
- **ARCHITECTURE.md** - Detalles técnicos
- **CHEATSHEET.md** - Comandos y referencias

### 2️⃣ Consola del Navegador

Abre con `F12` y ve los errores:

```javascript
Console → Muestra errores de JavaScript
Network → Muestra solicitudes API
```

### 3️⃣ Logs del Servidor

Mira la terminal donde ejecutaste `npm start`:

```
GET /api/health
POST /api/convert - 200
Error: ...
```

### 4️⃣ Verificar Instalación

Ejecuta el script de verificación:

```bash
bash verify.sh     # Linux/Mac
# Para Windows, ejecuta manualmente:
# npm install (si falta)
# npm start
```

---

## 🧪 PRUEBAS RÁPIDAS

### Prueba 1: ¿El servidor está activo?

```bash
curl http://localhost:3000/api/health
```

Deberías ver: `{"status":"ok","message":"Servidor activo"}`

### Prueba 2: ¿Puedo convertir una imagen?

1. Selecciona una imagen pequeña (< 1MB)
2. Convierte a WebP
3. Descarga el resultado

### Prueba 3: ¿Funciona redimensionamiento?

1. Abre una imagen
2. Establece 800x600
3. Haz clic en redimensionar
4. Ve el resultado

### Prueba 4: ¿Funciona rotación?

1. Sube una imagen
2. Elige 90°
3. Descarga e inspecciona

---

## 🚀 OPTIMIZACIÓN Y MEJORAS

### Mejorar Velocidad

1. Usar imágenes más pequeñas de entrada
2. Reducir calidad en conversión
3. Usar caché HTTP (en producción)

### Mejorar Almacenamiento

1. Usar AWS S3 en lugar de local
2. Comprimir puntos muy comprimidos
3. Implementar base de datos

### Mejorar Funcionalidad

1. Agregar batch processing
2. Agregar ajustes de brillo/contraste
3. Agregar aplicación de filtros

---

## 📊 MONITOREO

### Ver uso de disco

```bash
# Windows
dir /s d:\repo_JS\testin.ai\uploads\

# Linux/Mac
du -sh d:/repo_JS/testin.ai/uploads/
```

### Ver procesos de Node.js

```bash
# Windows
tasklist | findstr node

# Linux/Mac
ps aux | grep node
```

---

## 🔐 SEGURIDAD - VERIFICACIONES

### Verificar que CORS está configurado

Ver en `server.js` línea ~23:

```javascript
app.use(cors());
```

### Verificar validación de archivos

Ver en `server.js` línea ~45:

```javascript
fileFilter: (req, file, cb) => {
  const allowedMimes = ['image/jpeg', ...];
```

### Verificar límite de tamaño

Ver en `server.js` línea ~38:

```javascript
limits: { fileSize: 50 * 1024 * 1024 },
```

---

## 💡 CONSEJOS PRO

### Tip 1: Usa WebP para web

Genera 25-35% menos tamaño que JPEG manteniendo calidad.

### Tip 2: Calidad 80% es óptima

Balanza perfecta entre calidad y tamaño.

### Tip 3: Redimensiona primero

Si necesitas 800x600, redimensiona antes de convertir.

### Tip 4: Guarda comando útil

```bash
cls && npm start  # Windows (limpia terminal y ejecuta)
```

### Tip 5: Usa descripción de tarea

En VS Code, crea esta tarea en `.vscode/tasks.json`:

```json
{
	"label": "Start Server",
	"type": "shell",
	"command": "npm",
	"args": ["start"],
	"group": {
		"kind": "build",
		"isDefault": true
	}
}
```

---

## 🎓 RECURSOS EXTERNOS

### Documentación Oficial

- [Express.js](https://expressjs.com/)
- [Sharp](https://sharp.pixelplumbing.com/)
- [Node.js](https://nodejs.org/en/docs/)
- [MDN Web Docs](https://developer.mozilla.org/es/)

### Tutoriales (YouTube)

- "Node.js Beginner Tutorial"
- "Express.js Crash Course"
- "Image Processing with Sharp"

### Comunidades

- Stack Overflow (tag: `node.js`)
- GitHub Discussions
- Node.js Community

---

## 📝 REGISTRO DE CAMBIOS

### v1.0.0 (Actual)

- ✅ 4 operaciones de imagen
- ✅ 7 endpoints API
- ✅ Interfaz moderna
- ✅ Documentación completa

### v1.1.0 (Futuro)

- [ ] Base de datos (MongoDB)
- [ ] Autenticación (JWT)
- [ ] Historial de conversiones
- [ ] Batch processing

---

## 🆘 SI NADA FUNCIONA

### Plan de Recuperación (en orden):

1. **Reinicia todo**:

   ```bash
   # Ctrl+C para detener servidor
   # Limpia terminal
   npm start
   ```

2. **Reinstala dependencias**:

   ```bash
   rmdir /s node_modules
   del package-lock.json
   npm install
   npm start
   ```

3. **Verifica Node.js**:

   ```bash
   node --version
   npm --version
   ```

4. **Busca errores en consola**:
   - Abre `F12` navegador
   - Ve la pestaña Console
   - Copia el error completo

5. **Revisa documentación**:
   - Lee GUIDE.md completamente
   - Revisa ARCHITECTURE.md
   - Mira ejemplos en CHEATSHEET.md

6. **Última opción - Limpia todo**:
   ```bash
   cd d:\repo_JS\testin.ai
   rmdir /s /q node_modules
   rmdir /s /q uploads
   del package-lock.json
   npm install
   mkdir uploads
   npm start
   ```

---

## 📞 CONTACTO Y SOPORTE

Para reportar bugs o solicitar features:

1. Abre un issue en GitHub (si existe repo)
2. Incluye:
   - Descripción del problema
   - Steps para reproducir
   - Logs de error
   - Sistema operativo y versión Node.js

---

## ✅ CHECKLIST FINAL

Antes de reportar un error, verifica:

- [ ] He ejecutado `npm install`
- [ ] He iniciado el servidor con `npm start`
- [ ] He abierto `http://localhost:3000` (no otro puerto/IP)
- [ ] La imagen de prueba es válida
- [ ] La carpeta `uploads/` existe
- [ ] He recargado la página (Ctrl+F5)
- [ ] He visto los logs del servidor
- [ ] He chequeado la consola del navegador (F12)
- [ ] He probado con una imagen diferente
- [ ] He leído la documentación (GUIDE.md)

---

**Última actualización**: Febrero 2024
**Versión**: 1.0.0
**Estado**: ✅ Operativo
