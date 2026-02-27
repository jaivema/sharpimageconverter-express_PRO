const API_BASE = "http://localhost:3000/api";

// DOM Elements
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const loadingModal = document.getElementById("loadingModal");
const resultsSection = document.getElementById("results");
const resultContent = document.getElementById("resultContent");
const closeResultsBtn = document.getElementById("closeResults");

// Rastrear archivos procesados para limpiar
let currentProcessedFile = null;

// Tabs Functionality
tabButtons.forEach((btn) => {
	btn.addEventListener("click", () => {
		// Limpiar archivo anterior antes de cambiar de tab
		deleteProcessedFile();

		const tabName = btn.getAttribute("data-tab");

		// Remove active class from all tabs
		tabButtons.forEach((b) => b.classList.remove("active"));
		tabContents.forEach((content) => content.classList.remove("active"));

		// Add active class to clicked tab
		btn.classList.add("active");
		document.getElementById(tabName).classList.add("active");
	});
});

// Quality Range Slider
const qualitySlider = document.getElementById("convertQuality");
if (qualitySlider) {
	qualitySlider.addEventListener("input", (e) => {
		document.getElementById("qualityValue").textContent = e.target.value;
	});
}

// Helper: Show Loading Modal
function showLoading() {
	loadingModal.style.display = "flex";
}

// Helper: Hide Loading Modal
function hideLoading() {
	loadingModal.style.display = "none";
}

// Helper: Show Results
function showResults(html, filename = null) {
	resultContent.innerHTML = html;
	resultsSection.style.display = "block";
	currentProcessedFile = filename; // Guardar nombre de archivo para limpiar después
	window.scrollTo({ top: 0, behavior: "smooth" });
}

// Helper: Delete Processed File
async function deleteProcessedFile() {
	if (!currentProcessedFile) return;

	try {
		await fetch(`${API_BASE}/cleanup/${currentProcessedFile}`, {
			method: "DELETE",
		});
		console.log(`✓ Archivo limpiado: ${currentProcessedFile}`);
	} catch (error) {
		console.warn(
			`⚠ No se pudo limpiar ${currentProcessedFile}: ${error.message}`,
		);
	}
	currentProcessedFile = null;
	resultsSection.style.display = "none"; // Cerrar sección de resultados después de limpiar
}

// Helper: Hide Results
closeResultsBtn.addEventListener("click", () => {
	deleteProcessedFile();
	resultsSection.style.display = "none";
});

// Helper: Format Bytes
function formatBytes(bytes) {
	if (bytes < 1024) return bytes + " B";
	if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
	return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

// Helper: Download File with Button Disable
function downloadFile(url, buttonId) {
	const button = document.getElementById(buttonId);

	// Crear un link temporal para descargar
	const link = document.createElement("a");
	link.href = url;
	link.download = url.split("/").pop();
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);

	// Desactivar botón y cambiar apariencia
	setTimeout(() => {
		button.disabled = true;
		button.style.opacity = "0.5";
		button.style.cursor = "not-allowed";
		button.textContent = "✓ Descargado";
		button.style.backgroundColor = "#6c757d";
	}, 500);
}

// CONVERT FORM
const convertForm = document.getElementById("convertForm");
if (convertForm) {
	convertForm.addEventListener("submit", async (e) => {
		e.preventDefault();

		const formData = new FormData(convertForm);
		const file = convertForm.querySelector('input[type="file"]').files[0];

		if (!file) {
			alert("Por favor selecciona una imagen");
			return;
		}

		showLoading();

		try {
			const response = await fetch(`${API_BASE}/convert`, {
				method: "POST",
				body: formData,
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Error en la conversión");
			}

			const downloadButtonId = `download-convert-${Date.now()}`;
			const html = `
        <div class="success-message">✅ ¡Imagen convertida exitosamente!</div>
        <div class="result-stats">
          <p><strong>Formato:</strong> ${data.format.toUpperCase()}</p>
          <p><strong>Tamaño original:</strong> ${formatBytes(data.originalSize)}</p>
          <p><strong>Tamaño convertido:</strong> ${formatBytes(data.convertedSize)}</p>
          <p><strong>Reducción:</strong> ${data.reduction}</p>
          <button id="${downloadButtonId}" class="btn btn-success" onclick="downloadFile('${data.downloadUrl}', '${downloadButtonId}')">
            📥 Descargar Imagen
          </button>
        </div>
      `;

			showResults(html, data.filename);
			convertForm.reset();
		} catch (error) {
			alert("Error: " + error.message);
		} finally {
			hideLoading();
		}
	});
}

// RESIZE FORM
const resizeForm = document.getElementById("resizeForm");
if (resizeForm) {
	resizeForm.addEventListener("submit", async (e) => {
		e.preventDefault();

		const width = resizeForm.querySelector('input[name="width"]').value;
		const height = resizeForm.querySelector('input[name="height"]').value;

		if (!width && !height) {
			alert("Por favor ingresa al menos un ancho o alto");
			return;
		}

		const formData = new FormData(resizeForm);
		showLoading();

		try {
			const response = await fetch(`${API_BASE}/resize`, {
				method: "POST",
				body: formData,
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Error en el redimensionamiento");
			}

			const downloadButtonId = `download-resize-${Date.now()}`;
			const html = `
        <div class="success-message">✅ ¡Imagen redimensionada exitosamente!</div>
        <div class="result-stats">
          <p><strong>Dimensiones originales:</strong> ${data.originalDimensions}</p>
          <p><strong>Nuevas dimensiones:</strong> ${data.newDimensions}</p>
          <p><strong>Tamaño archivo:</strong> ${formatBytes(data.size)}</p>
          <button id="${downloadButtonId}" class="btn btn-success" onclick="downloadFile('${data.downloadUrl}', '${downloadButtonId}')">
            📥 Descargar Imagen
          </button>
        </div>
      `;

			showResults(html, data.filename);
			resizeForm.reset();
		} catch (error) {
			alert("Error: " + error.message);
		} finally {
			hideLoading();
		}
	});
}

// ROTATE FORM
const rotateForm = document.getElementById("rotateForm");
if (rotateForm) {
	rotateForm.addEventListener("submit", async (e) => {
		e.preventDefault();

		const formData = new FormData(rotateForm);
		showLoading();

		try {
			const response = await fetch(`${API_BASE}/rotate`, {
				method: "POST",
				body: formData,
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Error en la rotación");
			}

			const downloadButtonId = `download-rotate-${Date.now()}`;
			const html = `
        <div class="success-message">✅ ¡Imagen rotada exitosamente!</div>
        <div class="result-stats">
          <p><strong>Ángulo de rotación:</strong> ${data.angle}°</p>
          <button id="${downloadButtonId}" class="btn btn-success" onclick="downloadFile('${data.downloadUrl}', '${downloadButtonId}')">
            📥 Descargar Imagen
          </button>
        </div>
      `;

			showResults(html, data.filename);
			rotateForm.reset();
		} catch (error) {
			alert("Error: " + error.message);
		} finally {
			hideLoading();
		}
	});
}

// CROP FORM
const cropForm = document.getElementById("cropForm");
if (cropForm) {
	cropForm.addEventListener("submit", async (e) => {
		e.preventDefault();

		const width = cropForm.querySelector('input[name="width"]').value;
		const height = cropForm.querySelector('input[name="height"]').value;

		if (!width || !height) {
			alert("Por favor ingresa el ancho y alto a recortar");
			return;
		}

		const formData = new FormData(cropForm);
		showLoading();

		try {
			const response = await fetch(`${API_BASE}/crop`, {
				method: "POST",
				body: formData,
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Error en el recorte");
			}

			const downloadButtonId = `download-crop-${Date.now()}`;
			const html = `
        <div class="success-message">✅ ¡Imagen recortada exitosamente!</div>
        <div class="result-stats">
          <button id="${downloadButtonId}" class="btn btn-success" onclick="downloadFile('${data.downloadUrl}', '${downloadButtonId}')">
            📥 Descargar Imagen
          </button>
        </div>
      `;

			showResults(html, data.filename);
			cropForm.reset();
		} catch (error) {
			alert("Error: " + error.message);
		} finally {
			hideLoading();
		}
	});
}

// Check server health on page load
window.addEventListener("load", async () => {
	try {
		const response = await fetch(`${API_BASE}/health`);
		if (!response.ok) {
			throw new Error("Servidor no disponible");
		}
		console.log("✅ Servidor conectado");
	} catch (error) {
		console.error("⚠️ No se puede conectar al servidor:", error.message);
		alert(
			'⚠️ Error: No se puede conectar al servidor. Asegúrate de que está ejecutándose con "npm start"',
		);
	}
});
