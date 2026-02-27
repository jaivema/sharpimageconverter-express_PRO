# 🎯 Guía Completa de Uso - Image Converter Pro

## 📂 Estructura Final del Proyecto

```
d:\repo_JS\testin.ai\
├── 📄 server.js                    # Backend Express (punto de entrada)
├── 📄 package.json                 # Dependencias del proyecto
├── 📄 .env                         # Variables de entorno
├── 📄 .gitignore                   # Archivos a ignorar en Git
├── 📚 README.md                    # Documentación principal
├── 📚 QUICKSTART.md               # Guía de inicio rápido
├── 📚 ARCHITECTURE.md             # Documentación técnica
├── 📂 public/
│   ├── 📄 index.html              # Interfaz principal
│   ├── 📄 script.js               # Lógica JavaScript del cliente
│   └── 📄 styles.css              # Estilos CSS
└── 📂 uploads/                    # Imágenes temporales (generado al ejecutar)
```

## 🚀 Cómo Empezar (En 3 Pasos)

### Paso 1: Abrir Terminal

En VS Code:

```
Ctrl + ` (acento grave)
```

Asegúrate de estar en el directorio del proyecto:

```bash
cd d:\repo_JS\testin.ai
```

### Paso 2: Instalar Dependencias

```bash
npm install
```

Espera a que termine. Verás que se crea la carpeta `node_modules/`.

### Paso 3: Iniciar el Servidor

```bash
npm start
```

Deberías ver:

```
🚀 Servidor activo en http://localhost:3000
📁 Directorio de uploads: d:\repo_JS\testin.ai\uploads
```

Ahora abre en el navegador: **http://localhost:3000**

## 🎨 Usando la Aplicación

### Convertir Imagen

1. Haz clic en la pestaña "🔄 **Convertir**"
2. Selecciona una imagen (JPEG, PNG, WebP o GIF)
3. Elige el formato destino:
   - **WebP** (recomendado - mejor compresión)
   - **JPEG** (compatible, tamaño medio)
   - **PNG** (sin pérdida, más grande)
   - **AVIF** (mejor compresión que WebP)
4. Ajusta la **Calidad** con el slider (80% es bueno)
5. Haz clic en "⚡ **Convertir Imagen**"
6. Espera a que procese (verás spinning)
7. Haz clic en "📥 **Descargar Imagen**"

### Redimensionar Imagen

1. Pestaña "📐 **Redimensionar**"
2. Selecciona imagen
3. Ingresa **Ancho** y/o **Alto** en píxeles:
   - Solo ancho → altura escala automáticamente
   - Solo alto → ancho escala automáticamente
   - Ambos → ajusta según modo seleccionado
4. Modo de ajuste:
   - **Cover** (por defecto): Rellena el área, podría recortar
   - **Contain**: Encaja sin recortar, deja espacios
   - **Fill**: Estira/encoge a exactamente ese tamaño
5. Haz clic en "⚡ **Redimensionar**"

### Rotar Imagen

1. Pestaña "🔁 **Rotar**"
2. Selecciona imagen
3. Elige ángulo:
   - **90°** - Una vuelta a la derecha (landscape → portrait)
   - **180°** - Media vuelta (invierte)
   - **270°** - Tres cuartos a la derecha (portrait → landscape)
   - **-90°** - Una vuelta a la izquierda
4. Haz clic en "⚡ **Rotar Imagen**"

### Recortar Imagen

1. Pestaña "✂️ **Recortar**"
2. Selecciona imagen
3. Parámetros (todos en píxeles):
   - **Izquierda**: Desde dónde empezar en X (0 = borde izquierdo)
   - **Arriba**: Desde dónde empezar en Y (0 = borde superior)
   - **Ancho**: Cuántos píxeles de ancho extraer
   - **Alto**: Cuántos píxeles de alto extraer
4. Ejemplo: Si quieres un cuadrado de 200x200 comenzando en (50,50):
   ```
   Izquierda: 50
   Arriba: 50
   Ancho: 200
   Alto: 200
   ```
5. Haz clic en "⚡ **Recortar Imagen**"

## 💡 Consejos Útiles

### Calidad vs Tamaño

- **Calidad 100%**: Mejor calidad, archivo más grande
- **Calidad 80%**: Recomendado, buen balance
- **Calidad 50%**: Compresión máxima, visible degradación
- **WebP**: Es 25-35% más pequeño que JPEG a igual calidad

### Formatos Recomendados

```
Fotografías         → WebP 80% o JPEG 85%
Gráficos            → PNG
Iconos              → PNG o WebP
Web moderno         → WebP
Máxima compatibilidad → JPEG
Máxima compresión   → AVIF
```

### Casos de Uso Comunes

**Preparar imagen para web:**

```
Convertir a WebP, calidad 80%, redimensionar a 800px máximo
```

**Crear miniatura:**

```
Redimensionar a 200x200 cover, convertir a WebP
```

**Generar previsualizacion:**

```
Redimensionar a 1200x900, convertir a WebP, calidad 70%
```

## 🔧 Desarrollo

### Modo Desarrollo con Hot Reload

Si quieres que el servidor se reinicie automáticamente al cambiar archivos:

```bash
npm run dev
```

Esto usa **nodemon** y reinicia el servidor cada vez que modificas `server.js`.

### Ver Logs del Servidor

Abre la terminal integrada de VS Code (donde corre el servidor) para ver:

- Solicitudes entrantes
- Errores de procesamiento
- Información de archivos

### Modificar Límite de Tamaño

En `server.js` línea ~40:

```javascript
limits: { fileSize: 50 * 1024 * 1024 }, // Cambiar 50 a otro número
```

### Cambiar Puerto

Opción 1 - Variable de entorno:

```bash
PORT=3001 npm start
```

Opción 2 - Editar `.env`:

```
PORT=3001
```

## 📡 Usando con Postman o Similar

Puedes probar la API con herramientas como Postman:

**Convertir**

```
POST http://localhost:3000/api/convert
Body (form-data):
  - image: [seleccionar archivo]
  - format: webp
  - quality: 80
```

**Redimensionar**

```
POST http://localhost:3000/api/resize
Body (form-data):
  - image: [seleccionar archivo]
  - width: 800
  - height: 600
  - fit: cover
  - format: webp
  - quality: 80
```

## ❌ Solución de Problemas

### "Cannot find module 'express'"

```bash
npm install
```

### "EADDRINUSE: address already in use :::3000"

El puerto 3000 está ocupado. Opciones:

```bash
# Usar otro puerto
PORT=3001 npm start

# O matar el proceso en el puerto 3000
# En Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

### "Error: ENOENT: no such file or directory, open 'uploads'"

Las carpetas se crean automáticamente. Si persiste:

```bash
mkdir uploads
npm start
```

### Las imágenes no se cargan

1. Verifica permisos en carpeta `uploads/`
2. Asegúrate que el puerto es 3000
3. Recarga la página (Ctrl + F5)
4. Abre consola del navegador (F12) para ver errores

### "CORS error" en navegador

- No es problema si usas `localhost:3000` correctamente
- Si usas IP externa, debes modificar `cors()` en server.js

## 📚 Recursos Adicionales

- **Sharp Docs**: https://sharp.pixelplumbing.com/
- **Express Docs**: https://expressjs.com/
- **MDN Fetch API**: https://developer.mozilla.org/es/docs/Web/API/Fetch_API

## 🎓 Cómo Aprender del Código

### 1. Entiende el flujo

```
Frontend (index.html)
  → Usuario selecciona archivo
  → script.js valida y envía
  → Servidor (server.js) recibe
  → Sharp procesa
  → Respuesta JSON
  → script.js muestra resultado
```

### 2. Estudia cada archivo

- **index.html**: Estructura HTML
- **script.js**: Manejo de eventos y API
- **styles.css**: Diseño CSS moderno
- **server.js**: Lógica backend

### 3. Modifica y experimenta

- Cambia colors en CSS
- Añade nuevos formatos en server.js
- Modifica validaciones en script.js

## 🔐 Seguridad Implementada

✅ Validación de tipo de archivo  
✅ Límite de tamaño (50MB)  
✅ Nombres únicos de archivo  
✅ Eliminación automática  
✅ CORS configurado  
✅ Validación de parámetros  
✅ Manejo de errores robusto

## 📊 Estadísticas de Procesamiento

Después de procesar, verás:

```
Tamaño original: 2.5 MB
Tamaño convertido: 512 KB
Reducción: 80%
```

## 🎉 ¡Listo!

Ya tienes un backend y frontend completo, moderno y funcional para procesar imágenes.

**Próximos pasos:**

1. Instala dependencias: `npm install`
2. Inicia servidor: `npm start`
3. Abre: `http://localhost:3000`
4. ¡Pruébalo!

---

**Versión**: 1.0.0  
**Última actualización**: Febrero 2024  
**Autor**: Tu nombre aquí
