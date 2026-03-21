/**
 * Procesamiento 100% en el navegador (Canvas).
 * Compatible con GitHub Pages y con `npm start` sirviendo estáticos.
 */

const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const loadingModal = document.getElementById("loadingModal");
const resultsSection = document.getElementById("results");
const resultContent = document.getElementById("resultContent");
const closeResultsBtn = document.getElementById("closeResults");

let currentDownload = null;

function mimeForFormat(format) {
	const f = String(format).toLowerCase();
	if (f === "jpeg" || f === "jpg") return "image/jpeg";
	if (f === "png") return "image/png";
	if (f === "webp") return "image/webp";
	if (f === "avif") return "image/avif";
	return "image/webp";
}

function downloadNameForFormat(baseName, format) {
	const f = String(format).toLowerCase();
	const ext =
		f === "jpeg" || f === "jpg"
			? "jpg"
			: f === "png"
				? "png"
				: f === "webp"
					? "webp"
					: f === "avif"
						? "avif"
						: "webp";
	const stem = (baseName || "imagen").replace(/\.[^/.]+$/, "");
	return `${stem}.${ext}`;
}

async function canvasToBlob(canvas, format, quality) {
	const mime = mimeForFormat(format);
	const q =
		Math.min(100, Math.max(1, parseInt(String(quality), 10) || 80)) / 100;
	if (mime === "image/avif") {
		return new Promise((resolve, reject) => {
			canvas.toBlob(
				(blob) => {
					if (blob && blob.size > 0) resolve(blob);
					else
						reject(
							new Error(
								"AVIF no está soportado en este navegador. Prueba WebP o JPEG.",
							),
						);
				},
				"image/avif",
				q,
			);
		});
	}
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) =>
				blob
					? resolve(blob)
					: reject(new Error("No se pudo generar la imagen")),
			mime,
			mime === "image/png" ? undefined : q,
		);
	});
}

async function loadBitmap(file) {
	try {
		return await createImageBitmap(file);
	} catch {
		return new Promise((resolve, reject) => {
			const url = URL.createObjectURL(file);
			const img = new Image();
			img.onload = () => {
				URL.revokeObjectURL(url);
				createImageBitmap(img).then(resolve).catch(reject);
			};
			img.onerror = () => {
				URL.revokeObjectURL(url);
				reject(new Error("No se pudo cargar la imagen"));
			};
			img.src = url;
		});
	}
}

function releaseBitmap(bmp) {
	if (bmp && typeof bmp.close === "function") bmp.close();
}

tabButtons.forEach((btn) => {
	btn.addEventListener("click", () => {
		clearResultsState();
		const tabName = btn.getAttribute("data-tab");
		tabButtons.forEach((b) => b.classList.remove("active"));
		tabContents.forEach((content) => content.classList.remove("active"));
		btn.classList.add("active");
		document.getElementById(tabName).classList.add("active");
	});
});

const qualitySlider = document.getElementById("convertQuality");
if (qualitySlider) {
	qualitySlider.addEventListener("input", (e) => {
		document.getElementById("qualityValue").textContent = e.target.value;
	});
}

function showLoading() {
	loadingModal.style.display = "flex";
}

function hideLoading() {
	loadingModal.style.display = "none";
}

function clearResultsState() {
	if (currentDownload?.url) {
		URL.revokeObjectURL(currentDownload.url);
	}
	currentDownload = null;
	resultsSection.style.display = "none";
}

function showResults(html, blob, suggestedFilename) {
	if (currentDownload?.url) URL.revokeObjectURL(currentDownload.url);
	const url = URL.createObjectURL(blob);
	currentDownload = { url, blob, filename: suggestedFilename };
	resultContent.innerHTML = html;
	const btn = resultContent.querySelector(".js-download-btn");
	if (btn) {
		btn.addEventListener("click", () =>
			downloadFile(url, btn.id, suggestedFilename),
		);
	}
	resultsSection.style.display = "block";
	window.scrollTo({ top: 0, behavior: "smooth" });
}

closeResultsBtn.addEventListener("click", () => {
	clearResultsState();
});

function formatBytes(bytes) {
	if (bytes < 1024) return bytes + " B";
	if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
	return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function downloadFile(blobUrl, buttonId, filename) {
	const button = document.getElementById(buttonId);
	const link = document.createElement("a");
	link.href = blobUrl;
	link.download = filename || blobUrl.split("/").pop();
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	setTimeout(() => {
		if (button) {
			button.disabled = true;
			button.style.opacity = "0.5";
			button.style.cursor = "not-allowed";
			button.textContent = "✓ Descargado";
			button.style.backgroundColor = "#6c757d";
		}
	}, 300);
}

function canvasFromBitmap(bmp, w, h) {
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(w));
	canvas.height = Math.max(1, Math.round(h));
	const ctx = canvas.getContext("2d");
	ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
	return canvas;
}

function applyWithoutEnlargement(scale) {
	return Math.min(scale, 1);
}

function resizeToCanvas(bmp, widthIn, heightIn, fit, withoutEnlargement) {
	const sw = bmp.width;
	const sh = bmp.height;
	let tw = widthIn ? parseInt(String(widthIn), 10) : null;
	let th = heightIn ? parseInt(String(heightIn), 10) : null;
	if (tw && !th) th = Math.round((sh * tw) / sw);
	if (!tw && th) tw = Math.round((sw * th) / sh);
	if (!tw && !th) {
		tw = sw;
		th = sh;
	}

	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");

	if (fit === "fill") {
		canvas.width = tw;
		canvas.height = th;
		if (withoutEnlargement && sw <= tw && sh <= th) {
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, tw, th);
			const ox = (tw - sw) / 2;
			const oy = (th - sh) / 2;
			ctx.drawImage(bmp, 0, 0, sw, sh, ox, oy, sw, sh);
		} else {
			ctx.drawImage(bmp, 0, 0, sw, sh, 0, 0, tw, th);
		}
		return canvas;
	}

	if (fit === "cover") {
		let scale = Math.max(tw / sw, th / sh);
		if (withoutEnlargement) scale = applyWithoutEnlargement(scale);
		const nw = Math.round(sw * scale);
		const nh = Math.round(sh * scale);
		canvas.width = tw;
		canvas.height = th;
		const ox = (tw - nw) / 2;
		const oy = (th - nh) / 2;
		ctx.drawImage(bmp, 0, 0, sw, sh, ox, oy, nw, nh);
		return canvas;
	}

	let scale = Math.min(tw / sw, th / sh);
	if (withoutEnlargement) scale = applyWithoutEnlargement(scale);
	const nw = Math.round(sw * scale);
	const nh = Math.round(sh * scale);
	canvas.width = tw;
	canvas.height = th;
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, tw, th);
	const ox = (tw - nw) / 2;
	const oy = (th - nh) / 2;
	ctx.drawImage(bmp, 0, 0, sw, sh, ox, oy, nw, nh);
	return canvas;
}

function rotateCanvas(bmp, angleDeg) {
	const rad = (parseInt(String(angleDeg), 10) || 0) * (Math.PI / 180);
	const sin = Math.abs(Math.sin(rad));
	const cos = Math.abs(Math.cos(rad));
	const sw = bmp.width;
	const sh = bmp.height;
	const nw = Math.round(sw * cos + sh * sin);
	const nh = Math.round(sw * sin + sh * cos);
	const canvas = document.createElement("canvas");
	canvas.width = nw;
	canvas.height = nh;
	const ctx = canvas.getContext("2d");
	ctx.translate(nw / 2, nh / 2);
	ctx.rotate(rad);
	ctx.drawImage(bmp, -sw / 2, -sh / 2);
	return canvas;
}

function cropCanvas(bmp, left, top, width, height) {
	const l = Math.max(0, parseInt(String(left), 10) || 0);
	const t = Math.max(0, parseInt(String(top), 10) || 0);
	const w = parseInt(String(width), 10);
	const h = parseInt(String(height), 10);
	if (!w || !h) throw new Error("Ancho y alto de recorte inválidos");
	if (l + w > bmp.width || t + h > bmp.height) {
		throw new Error(
			"La región de recorte sale de la imagen. Ajusta valores.",
		);
	}
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	canvas.getContext("2d").drawImage(bmp, l, t, w, h, 0, 0, w, h);
	return canvas;
}

const convertForm = document.getElementById("convertForm");
if (convertForm) {
	convertForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		const file = convertForm.querySelector('input[type="file"]').files[0];
		if (!file) {
			alert("Por favor selecciona una imagen");
			return;
		}
		const format = convertForm.querySelector('[name="format"]').value;
		const quality = convertForm.querySelector('[name="quality"]').value;
		showLoading();
		let bmp;
		try {
			bmp = await loadBitmap(file);
			const canvas = canvasFromBitmap(bmp, bmp.width, bmp.height);
			const blob = await canvasToBlob(canvas, format, quality);
			const orig = file.size;
			const reduction = (((orig - blob.size) / orig) * 100).toFixed(2);
			const downloadButtonId = `download-convert-${Date.now()}`;
			const name = downloadNameForFormat(file.name, format);
			const html = `
        <div class="success-message">✅ ¡Imagen convertida exitosamente!</div>
        <div class="result-stats">
          <p><strong>Formato:</strong> ${String(format).toUpperCase()}</p>
          <p><strong>Tamaño original:</strong> ${formatBytes(orig)}</p>
          <p><strong>Tamaño convertido:</strong> ${formatBytes(blob.size)}</p>
          <p><strong>Reducción:</strong> ${reduction}%</p>
          <button type="button" id="${downloadButtonId}" class="btn btn-success js-download-btn">
            📥 Descargar Imagen
          </button>
        </div>
      `;
			showResults(html, blob, name);
			convertForm.reset();
			document.getElementById("qualityValue").textContent = "80";
		} catch (err) {
			alert("Error: " + err.message);
		} finally {
			releaseBitmap(bmp);
			hideLoading();
		}
	});
}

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
		const file = resizeForm.querySelector('input[type="file"]').files[0];
		if (!file) {
			alert("Por favor selecciona una imagen");
			return;
		}
		const fit = resizeForm.querySelector('[name="fit"]').value;
		const format = resizeForm.querySelector('[name="format"]').value;
		const quality = resizeForm.querySelector('[name="quality"]')?.value ?? 80;
		showLoading();
		let bmp;
		try {
			bmp = await loadBitmap(file);
			const metaW = bmp.width;
			const metaH = bmp.height;
			const canvas = resizeToCanvas(bmp, width, height, fit, true);
			const blob = await canvasToBlob(canvas, format, quality);
			const downloadButtonId = `download-resize-${Date.now()}`;
			const name = downloadNameForFormat(file.name, format);
			const html = `
        <div class="success-message">✅ ¡Imagen redimensionada exitosamente!</div>
        <div class="result-stats">
          <p><strong>Dimensiones originales:</strong> ${metaW}x${metaH}</p>
          <p><strong>Nuevas dimensiones:</strong> ${canvas.width}x${canvas.height}</p>
          <p><strong>Tamaño archivo:</strong> ${formatBytes(blob.size)}</p>
          <button type="button" id="${downloadButtonId}" class="btn btn-success js-download-btn">
            📥 Descargar Imagen
          </button>
        </div>
      `;
			showResults(html, blob, name);
			resizeForm.reset();
		} catch (err) {
			alert("Error: " + err.message);
		} finally {
			releaseBitmap(bmp);
			hideLoading();
		}
	});
}

const rotateForm = document.getElementById("rotateForm");
if (rotateForm) {
	rotateForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		const file = rotateForm.querySelector('input[type="file"]').files[0];
		if (!file) {
			alert("Por favor selecciona una imagen");
			return;
		}
		const angle = rotateForm.querySelector('[name="angle"]').value;
		const format = rotateForm.querySelector('[name="format"]').value;
		const quality = rotateForm.querySelector('[name="quality"]')?.value ?? 80;
		showLoading();
		let bmp;
		try {
			bmp = await loadBitmap(file);
			const canvas = rotateCanvas(bmp, angle);
			const blob = await canvasToBlob(canvas, format, quality);
			const downloadButtonId = `download-rotate-${Date.now()}`;
			const name = downloadNameForFormat(file.name, format);
			const html = `
        <div class="success-message">✅ ¡Imagen rotada exitosamente!</div>
        <div class="result-stats">
          <p><strong>Ángulo de rotación:</strong> ${angle}°</p>
          <button type="button" id="${downloadButtonId}" class="btn btn-success js-download-btn">
            📥 Descargar Imagen
          </button>
        </div>
      `;
			showResults(html, blob, name);
			rotateForm.reset();
		} catch (err) {
			alert("Error: " + err.message);
		} finally {
			releaseBitmap(bmp);
			hideLoading();
		}
	});
}

const cropForm = document.getElementById("cropForm");
if (cropForm) {
	cropForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		const file = cropForm.querySelector('input[type="file"]').files[0];
		if (!file) {
			alert("Por favor selecciona una imagen");
			return;
		}
		const left = cropForm.querySelector('input[name="left"]').value;
		const top = cropForm.querySelector('input[name="top"]').value;
		const cw = cropForm.querySelector('input[name="width"]').value;
		const ch = cropForm.querySelector('input[name="height"]').value;
		const format = cropForm.querySelector('[name="format"]')?.value ?? "webp";
		const quality = cropForm.querySelector('[name="quality"]')?.value ?? 80;
		showLoading();
		let bmp;
		try {
			bmp = await loadBitmap(file);
			const canvas = cropCanvas(bmp, left, top, cw, ch);
			const blob = await canvasToBlob(canvas, format, quality);
			const downloadButtonId = `download-crop-${Date.now()}`;
			const name = downloadNameForFormat(file.name, format);
			const html = `
        <div class="success-message">✅ ¡Imagen recortada exitosamente!</div>
        <div class="result-stats">
          <button type="button" id="${downloadButtonId}" class="btn btn-success js-download-btn">
            📥 Descargar Imagen
          </button>
        </div>
      `;
			showResults(html, blob, name);
			cropForm.reset();
		} catch (err) {
			alert("Error: " + err.message);
		} finally {
			releaseBitmap(bmp);
			hideLoading();
		}
	});
}

window.addEventListener("load", () => {
	console.log(
		"✅ Modo cliente: listo para GitHub Pages (sin API de servidor).",
	);
});
