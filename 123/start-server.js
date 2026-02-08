#!/usr/bin/env node

const liveServer = require('live-server');

const params = {
    port: 5500,
    host: '127.0.0.1',
    root: __dirname,
    open: true,
    ignore: 'node_modules',
    file: 'index.html',
    wait: 1000,
    logLevel: 0
};

console.log('🚀 Live Server iniciando en http://127.0.0.1:5500');
console.log('📁 Carpeta raíz:', __dirname);
console.log('✅ Presiona Ctrl+C para detener el servidor\n');

liveServer.start(params);
