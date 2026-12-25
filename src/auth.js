
import { supabase } from './supabase.js';

// Registrar una cuenta nueva
export async function registrarUsuario(email, password) {

    const { data, error } = await supabase.auth.signUp({
        email,
        password
    });

    if (error) {
        throw error;
    }

    return data;
}

// Iniciar sesión
export async function iniciarSesion(email, password) {

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        throw error;
    }

    return data;
}

// Cerrar sesión
export async function cerrarSesion() {

    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
}

// Consultar el usuario que inició sesión
export async function obtenerUsuario() {

    const { data, error } = await supabase.auth.getUser();

    if (error) {
        throw error;
    }

    return data.user;
}