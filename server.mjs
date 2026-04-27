// IMPORTAR MÓDULOS NECESARIOS
// http: para crear el servidor web
// fs/promises: para leer/escribir archivos 
// path: para trabajar con rutas de archivos
// fileURLToPath: convierte URL a ruta de archivo 
import http from 'http';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';


// Esto reemplaza a __dirname que no existe en ECMAScript Modules
const __NombreArchivo = fileURLToPath(import.meta.url);
// __dirname = carpeta donde está este archivo
const __dirname = path.dirname(__NombreArchivo);

// Puerto donde escuchará el servidor 
const PORT = 3000;
// Ruta completa del archivo JSON donde se guardaran los usuarios
const archivos_usuarios = path.join(__dirname, 'usuario.json');
// URL de la API externa que brindan los usuarios
const API_URL = 'https://api.escuelajs.co/api/v1/users';

// Funcion para guardar usuarios en archivo JSON
async function guardarUsuario(usuarios) {
    try {
        await fs.writeFile(archivos_usuarios, JSON.stringify(usuarios, null, 2));
        console.log("Usuario guardado correctamente");
    } catch (error) {
        console.error("Error al guardar al usuario: ", error.message);
        throw error; // Re-lanza el error para que el servidor lo maneje
    }
}

// Funcion para leer usuarios desde el archivo JSON
// Devuelve el array de usuarios o null si hay error
async function leerUsuarios() {
    try {
        const data = await fs.readFile(archivos_usuarios, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error al leer usuarios:", error.message);
        return null; // Retorna null si el archivo no existe o está corrupto
    }
}

// Funcion para obtener usuarios de la API externa
// Hace una petición a la API y devuelve los usuarios
async function obtenerUsuarios() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const usuarios = await response.json();
        return usuarios;
    } catch (error) {
        console.error("Error al obtener informacion de la API: ", error.message);
        throw error;
    }
}

// CREAR EL SERVIDOR HTTP
// createServer crea un servidor que escucha peticiones HTTP
// La función se ejecuta CADA VEZ que llega una petición
const server = http.createServer(async (req, res) => {
    // req = request (lo que envía el cliente: navegador)
    // res = response (lo que vamos a responder)
    const { url, method } = req; // Extraemos URL y método (GET, POST, etc.)
    
    console.log(`${method} ${url}`); // Log para ver qué peticiones llegan
    
    // RUTA 1: /usuarios con método GET
    if (url === '/usuarios' && method === 'GET') {
        try {
            // PASO 1: Obtener usuarios de la API externa
            const usuarios = await obtenerUsuarios();
            
            // PASO 2: Guardar esos usuarios en el archivo JSON
            await guardarUsuario(usuarios);
            
            // PASO 3: Leer el archivo y enviarlo al cliente
            const usuariosGuardados = await leerUsuarios();
            
            // writeHead = escribir cabecera de la respuesta
            // 200 = OK (éxito)
            // Content-Type = decimos que vamos a enviar JSON
            res.writeHead(200, { "Content-Type": "application/json" });
            // end = enviar la respuesta y cerrar la conexión
            res.end(JSON.stringify(usuariosGuardados)); // Enviamos los usuarios
            
        } catch (error) {
            // Si algo falla, respondemos con error 500 (Error interno del servidor)
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Error interno del servidor" }));
        }
    }
    // RUTA EXTRA: /usuarios/filtrados con método GET
    else if (url === '/usuarios/filtrados' && method === 'GET') {
        try {
            // Lee los usuarios que se guardó antes
            const usuarios = await leerUsuarios();
            
            // Si no hay usuarios 
            if (!usuarios) {
                
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ 
                    error: "Debe ejecutar primero la ruta /usuarios" 
                }));
                return; // Salimos de la función para no seguir ejecutando
            }
            
            // Filtra solo usuarios con ID menor a 10
            const usuariosFiltrados = usuarios.filter(user => user.id < 10);
            
            // Envia la respuesta con los usuarios filtrados
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(usuariosFiltrados));
            
        } catch (error) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Error interno del servidor" }));
        }
    }
    // CUALQUIER OTRA RUTA O MÉTODO
    else {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Recurso no encontrado" }));
    }
});

// INICIAR EL SERVIDOR
// El servidor empieza a escuchar en el puerto 3000
server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Endpoints disponibles:`);
    console.log(`   - GET http://localhost:${PORT}/usuarios`);
    console.log(`   - GET http://localhost:${PORT}/usuarios/filtrados (extra)`);
});