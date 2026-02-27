# Guía de Inicio Rápido

## 🚀 Primeros Pasos

### 1. Instalar Dependencias

```bash
cd d:\repo_JS\testin.ai
npm install
```

Este comando instalará:

- Express (framework web)
- Sharp (procesamiento de imágenes)
- Multer (manejo de uploads)
- CORS (control de acceso)
- Dotenv (variables de entorno)
- Nodemon (dev - reinicio automático)

### 2. Iniciar la Aplicación

**Producción:**

```bash
npm start
```

**Desarrollo (con hot reload):**

```bash
npm run dev
```

### 3. Abrir en el Navegador

Una vez que veas:

```
🚀 Servidor activo en http://localhost:3000
📁 Directorio de uploads: ...
```

Abre tu navegador en: **http://localhost:3000**

## ✅ Verificar Instalación

La aplicación mostrará un mensaje si el servidor está conectado correctamente. Si ves un error, asegúrate de:

1. ✓ Node.js está instalado: `node --version`
2. ✓ npm está instalado: `npm --version`
3. ✓ Las dependencias se instalaron: `npm install`
4. ✓ El servidor está corriendo: `npm start`
5. ✓ Usas `http://localhost:3000` (no otra IP)

## 📦 Estructura de Archivos Creados

```
d:\repo_JS\testin.ai\
├── server.js                    # Backend Express
├── package.json                 # Configuración de npm
├── .env                         # Variables de entorno
├── .gitignore                   # Archivos a ignorar
├── README.md                    # Documentación completa
├── QUICKSTART.md               # Este archivo
├── public/
│   ├── index.html              # Interfaz web
│   ├── script.js               # Lógica JavaScript
│   └── styles.css              # Estilos CSS
└── uploads/                    # Directorio para imágenes temporales
```

## 🎨 Características Implementadas

### ✨ Frontend

- Interfaz moderna y responsive
- 4 pestañas: Convertir, Redimensionar, Rotar, Recortar
- Formularios intuitivos
- Validación de entrada
- Preview de resultados
- Descarga automática

### ⚙️ Backend

- 5 endpoints API principales
- Procesamiento con Sharp
- Validación de archivos
- Manejo de errores robusto
- Limpieza automática de archivos
- CORS habilitado

## 🔧 Comandos Disponibles

```bash
npm start          # Inicia el servidor en producción
npm run dev        # Inicia con nodemon (desarrollo)
npm install        # Instala dependencias
```

## 📝 Notas Importantes

- Las imágenes se guardan temporalmente en la carpeta `uploads/`
- Los archivos se eliminan automáticamente después de 5 segundos de descargar
- Máximo tamaño de imagen: 50MB
- Soporta: JPEG, PNG, WebP, GIF

## 🆘 Solución de Problemas

| Problema                | Solución                                         |
| ----------------------- | ------------------------------------------------ |
| "Cannot find module"    | `npm install`                                    |
| Puerto 3000 en uso      | `PORT=3001 npm start`                            |
| CORS Error              | Verifica que el servidor corre en localhost:3000 |
| Archivos no se procesan | Verifica permisos en carpeta `uploads/`          |

## 📚 Documentación Adicional

- Ver [README.md](README.md) para documentación completa de API
- Ver [server.js](server.js) para detalles técnicos del backend
- Ver [public/index.html](public/index.html) para estructura HTML

---

¡Listo para comenzar! 🎉
