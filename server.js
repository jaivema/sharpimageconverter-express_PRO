const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const sharp = require("sharp");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Configurar multer para uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, uploadDir);
	},
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
		cb(null, uniqueSuffix + path.extname(file.originalname));
	},
});

const upload = multer({
	storage: storage,
	limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
	fileFilter: (req, file, cb) => {
		const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
		if (allowedMimes.includes(file.mimetype)) {
			cb(null, true);
		} else {
			cb(new Error("Solo se permiten imágenes (JPEG, PNG, WebP, GIF)"));
		}
	},
});

// Rutas API

/**
 * DELETE /api/cleanup/:filename
 * Eliminar archivo procesado
 */
app.delete("/api/cleanup/:filename", async (req, res) => {
	try {
		const filePath = path.join(uploadDir, req.params.filename);

		// Validar que el archivo está en la carpeta de uploads
		if (!filePath.startsWith(uploadDir)) {
			return res.status(400).json({ error: "Acceso denegado" });
		}

		if (!fs.existsSync(filePath)) {
			return res.status(404).json({ error: "Archivo no encontrado" });
		}

		await fs.promises.unlink(filePath);
		console.log(`✓ Archivo limpiado: ${req.params.filename}`);

		res.json({ success: true, message: "Archivo eliminado" });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

/**
 * GET /api/health
 * Verificar estado del servidor
 */
app.get('/api/health', (req, res) => {
	res.json({ status: "ok", message: "Servidor activo" });
});

/**
 * POST /api/convert
 * Convertir imagen a diferentes formatos
 * Body: { format: 'webp'|'jpeg'|'png', quality: 1-100 }
 */
app.post('/api/convert', upload.single("image"), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ error: "No se envió imagen" });
		}

		const { format = "webp", quality = 80 } = req.body;
		const inputPath = req.file.path;
		const outputFilename = `converted-${Date.now()}.${format}`;
		const outputPath = path.join(uploadDir, outputFilename);

		// Obtener tamaño del original ANTES de procesarlo
		const originalStats = fs.statSync(inputPath);

		// Leer archivo a buffer para que Sharp no lo bloquee
		const buffer = await fs.promises.readFile(inputPath);

		let pipeline = sharp(buffer);

		// Aplicar conversión según el formato
		switch (format.toLowerCase()) {
			case "webp":
				pipeline = pipeline.webp({ quality: parseInt(quality) });
				break;
			case "jpeg":
				pipeline = pipeline.jpeg({ quality: parseInt(quality) });
				break;
			case "png":
				pipeline = pipeline.png();
				break;
			case "avif":
				pipeline = pipeline.avif({ quality: parseInt(quality) });
				break;
			default:
				return res.status(400).json({ error: "Formato no soportado" });
		}

		await pipeline.toFile(outputPath);

		// AHORA Sharp no bloquea el archivo, podemos eliminarlo directamente
		await fs.promises.unlink(inputPath);

		const convertedStats = fs.statSync(outputPath);
		const reduction = (
			((originalStats.size - convertedStats.size) / originalStats.size) *
			100
		).toFixed(2);

		res.json({
			success: true,
			filename: outputFilename,
			format: format,
			originalSize: originalStats.size,
			convertedSize: convertedStats.size,
			reduction: `${reduction}%`,
			downloadUrl: `/download/${outputFilename}`,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

/**
 * POST /api/resize
 * Redimensionar imagen
 * Body: { width: number, height: number, fit: 'cover'|'contain'|'fill' }
 */
app.post('/api/resize', upload.single("image"), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ error: "No se envió imagen" });
		}

		const {
			width,
			height,
			fit = "cover",
			format = "webp",
			quality = 80,
		} = req.body;
		const inputPath = req.file.path;
		const outputFilename = `resized-${Date.now()}.${format}`;
		const outputPath = path.join(uploadDir, outputFilename);

		// Leer archivo a buffer para que Sharp no lo bloquee
		const buffer = await fs.promises.readFile(inputPath);
		const metadata = await sharp(buffer).metadata();

		let pipeline = sharp(buffer);

		if (width || height) {
			pipeline = pipeline.resize(
				parseInt(width) || null,
				parseInt(height) || null,
				{
					fit: fit,
					withoutEnlargement: true,
				},
			);
		}

		// Aplicar formato
		switch (format.toLowerCase()) {
			case "webp":
				pipeline = pipeline.webp({ quality: parseInt(quality) });
				break;
			case "jpeg":
				pipeline = pipeline.jpeg({ quality: parseInt(quality) });
				break;
			case "png":
				pipeline = pipeline.png();
				break;
			default:
				pipeline = pipeline.webp({ quality: parseInt(quality) });
		}

		await pipeline.toFile(outputPath);

		// AHORA Sharp no bloquea el archivo, podemos eliminarlo directamente
		await fs.promises.unlink(inputPath);

		const convertedStats = fs.statSync(outputPath);

		res.json({
			success: true,
			filename: outputFilename,
			originalDimensions: `${metadata.width}x${metadata.height}`,
			newDimensions: `${width || "auto"}x${height || "auto"}`,
			size: convertedStats.size,
			downloadUrl: `/download/${outputFilename}`,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

/**
 * POST /api/rotate
 * Rotar imagen
 * Body: { angle: number }
 */
app.post('/api/rotate', upload.single("image"), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ error: "No se envió imagen" });
		}

		const { angle = 90, format = "webp", quality = 80 } = req.body;
		const inputPath = req.file.path;
		const outputFilename = `rotated-${Date.now()}.${format}`;
		const outputPath = path.join(uploadDir, outputFilename);

		// Leer archivo a buffer para que Sharp no lo bloquee
		const buffer = await fs.promises.readFile(inputPath);

		let pipeline = sharp(buffer).rotate(parseInt(angle));

		switch (format.toLowerCase()) {
			case "webp":
				pipeline = pipeline.webp({ quality: parseInt(quality) });
				break;
			case "jpeg":
				pipeline = pipeline.jpeg({ quality: parseInt(quality) });
				break;
			case "png":
				pipeline = pipeline.png();
				break;
			default:
				pipeline = pipeline.webp({ quality: parseInt(quality) });
		}

		await pipeline.toFile(outputPath);

		// AHORA Sharp no bloquea el archivo, podemos eliminarlo directamente
		await fs.promises.unlink(inputPath);

		res.json({
			success: true,
			filename: outputFilename,
			angle: angle,
			downloadUrl: `/download/${outputFilename}`,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

/**
 * POST /api/crop
 * Recortar imagen
 * Body: { left: number, top: number, width: number, height: number }
 */
app.post('/api/crop', upload.single("image"), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ error: "No se envió imagen" });
		}

		const {
			left = 0,
			top = 0,
			width,
			height,
			format = "webp",
			quality = 80,
		} = req.body;
		const inputPath = req.file.path;
		const outputFilename = `cropped-${Date.now()}.${format}`;
		const outputPath = path.join(uploadDir, outputFilename);

		// Leer archivo a buffer - Sharp procesa desde memoria
		const buffer = await fs.promises.readFile(inputPath);

		let pipeline = sharp(buffer).extract({
			left: parseInt(left),
			top: parseInt(top),
			width: parseInt(width),
			height: parseInt(height),
		});

		switch (format.toLowerCase()) {
			case "webp":
				pipeline = pipeline.webp({ quality: parseInt(quality) });
				break;
			case "jpeg":
				pipeline = pipeline.jpeg({ quality: parseInt(quality) });
				break;
			case "png":
				pipeline = pipeline.png();
				break;
			default:
				pipeline = pipeline.webp({ quality: parseInt(quality) });
		}

		await pipeline.toFile(outputPath);

		// Sharp completó y liberó el buffer, ahora podemos eliminar el archivo original
		await fs.promises.unlink(inputPath);

		res.json({
			success: true,
			filename: outputFilename,
			downloadUrl: `/download/${outputFilename}`,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

/**
 * GET /api/info/:filename
 * Obtener información de la imagen
 */
app.get('/api/info/:filename', async (req, res) => {
	try {
		const filePath = path.join(uploadDir, req.params.filename);

		if (!fs.existsSync(filePath)) {
			return res.status(404).json({ error: "Archivo no encontrado" });
		}

		const metadata = await sharp(filePath).metadata();
		const stats = fs.statSync(filePath);

		res.json({
			filename: req.params.filename,
			width: metadata.width,
			height: metadata.height,
			format: metadata.format,
			size: stats.size,
			space: metadata.space,
			hasAlpha: metadata.hasAlpha,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

/**
 * GET /download/:filename
 * Descargar imagen procesada
 */
app.get('/download/:filename', (req, res) => {
	try {
		const filePath = path.join(uploadDir, req.params.filename);

		if (!fs.existsSync(filePath)) {
			return res.status(404).json({ error: "Archivo no encontrado" });
		}

		res.download(filePath, () => {
			// Limpiar archivo después de descarga con pequeño delay
			setTimeout(async () => {
				try {
					await fs.promises.unlink(filePath);
					console.log(
						`✓ Archivo descargado y eliminado: ${req.params.filename}`,
					);
				} catch (error) {
					console.warn(
						`⚠ No se pudo eliminar ${req.params.filename}: ${error.code}`,
					);
				}
			}, 500);
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// Manejo de errores
app.use((err, req, res, next) => {
	console.error(err.stack);
	res.status(500).json({
		error: "Error interno del servidor",
		message: err.message,
	});
});

app.listen(PORT, () => {
	console.log(`\n🚀 Servidor activo en http://localhost:${PORT}`);
	console.log(`📁 Directorio de uploads: ${uploadDir}\n`);
});

module.exports = app;
