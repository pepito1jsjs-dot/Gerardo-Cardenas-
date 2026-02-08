#!/bin/bash
# Script para instalar dependencias y configurar la aplicación

echo "📦 Instalando dependencias..."
npm install

echo ""
echo "🔐 Configurando variables de entorno..."

# Verificar si .env existe
if [ ! -f .env ]; then
    echo "Creando .env desde .env.example..."
    cp .env.example .env
    echo ""
    echo "⚠️  IMPORTANTE:"
    echo "Edita el archivo .env y añade tu clave API de OpenAI:"
    echo "OPENAI_API_KEY=sk-proj-tu-clave-aqui"
else
    echo "✅ Archivo .env ya existe"
fi

echo ""
echo "✅ Setup completado!"
echo ""
echo "Para ejecutar el servidor:"
echo "  npm run dev"
echo ""
echo "Para ejecutar servidor + cliente:"
echo "  npm run both"
