// Importamos la biblioteca de Supabase
import { createClient } from '@supabase/supabase-js';

// Datos de conexión del proyecto
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY;
console.log(
    'URL encontrada:',
    Boolean(import.meta.env.VITE_SUPABASE_URL)
);

console.log(
    'Clave encontrada:',
    Boolean(import.meta.env.VITE_SUPABASE_KEY)
);

// Creamos el cliente de Supabase
export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);