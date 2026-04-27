import http from 'http';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath} from 'url';

const __NombreArchivo = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__NombreArchivo)

const PORT = 3000;
const archivos_usuarios = path.join(__dirname, 'usuario.json');
const API_URL = 'https://api.escuelajs.co/api/v1/users';

async function guardarUsuario(usuarios) {
    try {
        await fs.writefile(archivos_usuarios, JSON.stringify(usuarios, null, 2 ));
        console.log ("Usuario guardado correctamente");
    } catch (error) {
        console.error("Error al guardar al usuario: ", error.message);
        throw error;
    }
} 

async function leerUsuarios() {
    try{
        const data = await fs.readFile(archivos_usuarios, 'utf8')
        return JSON.parse(data);


    }catch(error){
         console.error("Error al leer usuarios:", error.message);
        return null;
    }
}

async function obtenerUsuarios() {

    try{
        const response = await fetch(API_URL);
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        const usuarios = await response.json();
        return usuarios;

    }catch(error){
        console.error("Error al obtener informacion de la API: ", error.message);
        throw error;
    }
}

const server = http.createServer(async (req,res) => {
    const {url, method } = req;

    console.log(`${method} ${url}`);

    if (url ==='/usuarios' && method === 'GET') {
        try{
            const usuarios = await obtenerUsuarios();
            await guardarUsuario(usuarios);
            const usuariosGuardados= await leerUsuarios();
            
            res.writeHead(200, { "Content-Type": "application/json" })
            res.end (JSON.stringify({ error: "Error interno del servidor" }));

            
        }catch(error){
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Error interno del servidor" }));
        }

    }
    else if(url === '/usuarios/filtrados' && method === 'GET')
        {
            try{
                const usuarios = await leerUsuarios();

                if(!usuarios){
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Debe ejecutar primero la ruta /usuarios" }));

                return;
                }

                const usuariosFiltrados = usuarios.filter(user => user.id < 10);

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(usuariosFiltrados));

            }catch(error){
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Error interno del servidor" }));
            }
        }
    else {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Recurso no encontrado" }));
    }

});

server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Endpoints disponibles:`);
    console.log(`   - GET http://localhost:${PORT}/usuarios`);
    console.log(`   - GET http://localhost:${PORT}/usuarios/filtrados (extra)`)
});