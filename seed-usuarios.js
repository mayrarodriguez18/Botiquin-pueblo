const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const bcrypt = require('bcrypt');

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function main() {
  loadEnv();

  const force = process.argv.includes('--force');
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'botiquin',
  });

  try {
    await client.connect();

    const nombresRoles = ['ADMINGENERAL', 'ADMINMEDICO', 'ADMINCENTRO'];
    const descripciones = {
      ADMINGENERAL: 'Administrador general con acceso a todo el sistema',
      ADMINMEDICO: 'Admin médico: medicamentos, inventario, lotes y movimientos',
      ADMINCENTRO: 'Administrador de centro de salud',
    };

    for (const nombre of nombresRoles) {
      await client.query(
        `INSERT INTO roles (nombre_rol, descripcion)
         VALUES ($1, $2)
         ON CONFLICT (nombre_rol) DO NOTHING`,
        [nombre, descripciones[nombre]],
      );
    }

    const rolesResult = await client.query(
      'SELECT id_rol, nombre_rol FROM roles WHERE nombre_rol = ANY($1::text[])',
      [nombresRoles],
    );
    const idPorRol = Object.fromEntries(
      rolesResult.rows.map((rol) => [rol.nombre_rol, rol.id_rol]),
    );

    const centrosResult = await client.query(
      'SELECT id_centro FROM centros_salud ORDER BY id_centro ASC LIMIT 1',
    );
    let idCentro = centrosResult.rows[0]?.id_centro ?? null;

    if (idCentro === null) {
      const nuevoCentro = await client.query(
        `INSERT INTO centros_salud (nombre, es_hospital_central, direccion)
         VALUES ($1, $2, $3)
         RETURNING id_centro`,
        ['Centro de Salud Principal', true, 'Dirección pendiente'],
      );
      idCentro = nuevoCentro.rows[0].id_centro;
    }

    const usuarios = [
      {
        nombre: 'Administrador General',
        username: 'admin',
        password: 'Admin12345',
        rol: 'ADMINGENERAL',
        id_centro: null,
      },
      {
        nombre: 'Admin Médico',
        username: 'admin.medico',
        password: 'Medico12345',
        rol: 'ADMINMEDICO',
        id_centro: idCentro,
      },
    ];

    for (const usuario of usuarios) {
      const values = [
        usuario.nombre,
        usuario.username.toLowerCase(),
        bcrypt.hashSync(usuario.password, 12),
        true,
        idPorRol[usuario.rol],
        usuario.id_centro,
      ];

      const existente = await client.query(
        'SELECT id_user FROM usuarios WHERE username = $1',
        [usuario.username.toLowerCase()],
      );

      if (existente.rows.length > 0) {
        if (force) {
          await client.query(
            `UPDATE usuarios
             SET nombre_completo = $1,
                 password_hash = $3,
                 estado = $4,
                 id_rol = $5,
                 id_centro = $6
             WHERE username = $2`,
            values,
          );
          console.log(`Actualizado: ${usuario.username}`);
        } else {
          console.log(
            `Ya existe: ${usuario.username} (usa --force para restablecer contraseña y rol)`,
          );
        }
        continue;
      }

      await client.query(
        `INSERT INTO usuarios
           (nombre_completo, username, password_hash, estado, id_rol, id_centro)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        values,
      );
      console.log(`Creado: ${usuario.username}`);
    }

    console.log('\nCredenciales para iniciar sesión:');
    console.log('  Administrador general: admin / Admin12345');
    console.log('  Admin médico:          admin.medico / Medico12345');
    console.log('\nCámbialas después de entrar si este entorno no es local.');
  } catch (error) {
    console.error('\nNo se pudieron crear los usuarios:', error.message);
    console.error(
      'Verifica que PostgreSQL esté activo y que existan las tablas roles, centros_salud y usuarios.',
    );
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => undefined);
  }
}

main();
