
// Importamos la conexión de Supabase
import { supabase } from './supabase.js';

// Función para comprobar la conexión
async function probarConexion() {

    try {
        // Consultamos la tabla de movimientos
        const { data, error } = await supabase
            .from('movimientos')
            .select('*')
            .limit(1);

        // Si existe algún problema, lo mostramos
        if (error) {
            throw error;
        }

        console.log('¡Conexión exitosa con Supabase!');
        console.log('Datos recibidos:', data);

    } catch (error) {

        console.error('Error de conexión:', error.message);

    }
}

// Ejecutamos la prueba
probarConexion();