#!/bin/bash
# Script de verificación para Image Converter Pro
# Uso: bash verify.sh o chmod +x verify.sh && ./verify.sh

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variables
project_dir=$(pwd)
carpeta=$(basename $project_dir)
errors=0
warnings=0

echo "════════════════════════════════════════════════════════════"
echo "  🔍 Verificación de Instalación - Image Converter Pro"
echo "════════════════════════════════════════════════════════════"
echo -e "${BLUE} $carpeta${NC}"
echo ""

# Función para verificar archivo
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
    else
        echo -e "${RED}✗${NC} $1 (FALTA)"
        ((errors++))
    fi
}

# Función para verificar carpeta
check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
    else
        echo -e "${YELLOW}⚠${NC} $1/ (no existente, se crea al ejecutar)"
        ((warnings++))
    fi
}

# Función para verificar comando
check_command() {
    if command -v $1 &> /dev/null; then
        version=$($1 --version 2>/dev/null | head -n 1)
        echo -e "${GREEN}✓${NC} $1 instalado - $version"
    else
        echo -e "${RED}✗${NC} $1 no instalado"
        ((errors++))
    fi
}

echo -e "${BLUE}1. Verificando archivos principales:${NC}"
check_file "package.json"
check_file "server.js"
check_file ".env"
check_file ".gitignore"
echo ""

echo -e "${BLUE}2. Verificando archivos frontend:${NC}"
check_file "public/index.html"
check_file "public/script.js"
check_file "public/styles.css"
echo ""

echo -e "${BLUE}3. Verificando documentación:${NC}"
check_file "README.md"
check_file "QUICKSTART.md"
check_file "GUIDE.md"
check_file "ARCHITECTURE.md"
check_file "00_INICIO_AQUI.md"
echo ""

echo -e "${BLUE}4. Verificando carpetas:${NC}"
check_dir "public"
check_dir "node_modules" || echo -e "${YELLOW}⚠${NC}  node_modules/ (ejecuta: npm install)"
check_dir "uploads" || echo -e "${YELLOW}⚠${NC}  uploads/ (se crea al ejecutar npm start)"
echo ""

echo -e "${BLUE}5. Requisitos del Sistema:${NC}"
check_command "node"
check_command "npm"
echo ""

# Verificar contenido de package.json
echo -e "${BLUE}6. Verificando dependencias en package.json:${NC}"
if grep -q "express" package.json; then
    echo -e "${GREEN}✓${NC} express configurado"
else
    echo -e "${RED}✗${NC} express no configurado"
    ((errors++))
fi

if grep -q "sharp" package.json; then
    echo -e "${GREEN}✓${NC} sharp configurado"
else
    echo -e "${RED}✗${NC} sharp no configurado"
    ((errors++))
fi

if grep -q "multer" package.json; then
    echo -e "${GREEN}✓${NC} multer configurado"
else
    echo -e "${RED}✗${NC} multer no configurado"
    ((errors++))
fi

if grep -q "cors" package.json; then
    echo -e "${GREEN}✓${NC} cors configurado"
else
    echo -e "${RED}✗${NC} cors no configurado"
    ((errors++))
fi
echo ""

# Verificar scripts en package.json
echo -e "${BLUE}7. Verificando scripts disponibles:${NC}"
if grep -q '"start"' package.json; then
    echo -e "${GREEN}✓${NC} Script 'npm start' disponible"
else
    echo -e "${RED}✗${NC} Script 'npm start' no configurado"
    ((errors++))
fi

if grep -q '"dev"' package.json; then
    echo -e "${GREEN}✓${NC} Script 'npm run dev' disponible (con nodemon)"
else
    echo -e "${YELLOW}⚠${NC} Script 'npm run dev' no configurado"
    ((warnings++))
fi
echo ""

# Verificar que server.js tiene los endpoints principales
echo -e "${BLUE}8. Verificando endpoints del servidor:${NC}"
if grep -q "app.post('/api/convert'" server.js; then
    echo -e "${GREEN}✓${NC} Endpoint /api/convert disponible"
else
    echo -e "${RED}✗${NC} Endpoint /api/convert NO ENCONTRADO"
    ((errors++))
fi

if grep -q "app.post('/api/resize'" server.js; then
    echo -e "${GREEN}✓${NC} Endpoint /api/resize disponible"
else
    echo -e "${RED}✗${NC} Endpoint /api/resize NO ENCONTRADO"
    ((errors++))
fi

if grep -q "app.post('/api/rotate'" server.js; then
    echo -e "${GREEN}✓${NC} Endpoint /api/rotate disponible"
else
    echo -e "${RED}✗${NC} Endpoint /api/rotate NO ENCONTRADO"
    ((errors++))
fi

if grep -q "app.post('/api/crop'" server.js; then
    echo -e "${GREEN}✓${NC} Endpoint /api/crop disponible"
else
    echo -e "${RED}✗${NC} Endpoint /api/crop NO ENCONTRADO"
    ((errors++))
fi

if grep -q "app.get('/api/health'" server.js; then
    echo -e "${GREEN}✓${NC} Endpoint /api/health disponible"
else
    echo -e "${RED}✗${NC} Endpoint /api/health NO ENCONTRADO"
    ((errors++))
fi
echo ""

# Resumen
echo "════════════════════════════════════════════════════════════"
echo -e "${BLUE}RESUMEN:${NC}"
if [ $errors -eq 0 ]; then
    echo -e "${GREEN}✓ Verificación completada - Sin errores${NC}"
else
    echo -e "${RED}✗ Se encontraron $errors errores${NC}"
fi

if [ $warnings -gt 0 ]; then
    echo -e "${YELLOW}⚠ Se encontraron $warnings advertencias${NC}"
fi
echo ""

echo -e "${BLUE}PRÓXIMOS PASOS:${NC}"
if [ ! -d "node_modules" ]; then
    echo -e "1. ${YELLOW}Instala dependencias:${NC} npm install"
    echo -e "2. ${YELLOW}Inicia el servidor:${NC} npm start"
else
    echo -e "1. ${GREEN}✓ Dependencias ya instaladas${NC}"
    echo -e "2. ${YELLOW}Inicia el servidor:${NC} npm start"
fi
echo -e "3. ${YELLOW}Abre en navegador:${NC} http://localhost:3000"
echo ""

echo "════════════════════════════════════════════════════════════"
echo ""

# Exit code
if [ $errors -eq 0 ]; then
    exit 0
else
    exit 1
fi
