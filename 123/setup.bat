@echo off
REM Script para instalar dependencias y configurar la aplicación en Windows

echo 📦 Instalando dependencias...
call npm install

echo.
echo 🔐 Configurando variables de entorno...

REM Verificar si .env existe
if not exist .env (
    echo Creando .env desde .env.example...
    copy .env.example .env
    echo.
    echo ⚠️  IMPORTANTE:
    echo Edita el archivo .env y añade tu clave API de OpenAI:
    echo OPENAI_API_KEY=sk-proj-tu-clave-aqui
) else (
    echo ✅ Archivo .env ya existe
)

echo.
echo ✅ Setup completado!
echo.
echo Para ejecutar el servidor:
echo   npm run dev
echo.
echo Para ejecutar servidor + cliente:
echo   npm run both
pause
