import React, { useEffect, useState } from 'react';
import { UserPlus, Shield, Power } from 'lucide-react';

async function hashSHA256(texto) {
  const encoder = new TextEncoder();
  const data = encoder.encode(texto);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('Cajero');

  const cargarUsuarios = async () => {
    const res = await fetch('http://localhost:3001/usuarios');
    const data = await res.json();
    setUsuarios(data);
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const crearUsuario = async (e) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || !password.trim()) return;

    const passwordHash = await hashSHA256(password);
    await fetch('http://localhost:3001/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: nombre.trim(),
        email: email.trim(),
        passwordHash,
        rol,
        estado: 'Activo',
      }),
    });

    setNombre('');
    setEmail('');
    setPassword('');
    setRol('Cajero');
    cargarUsuarios();
  };

  const cambiarEstado = async (usuario) => {
    const nuevoEstado = usuario.estado === 'Activo' ? 'Inactivo' : 'Activo';
    await fetch(`http://localhost:3001/usuarios/${usuario.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nuevoEstado }),
    });
    cargarUsuarios();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Usuarios y Roles</h1>
          <p>Administración de accesos y permisos del personal de ING Sistemas</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Registrar Nuevo Usuario</h3>
        </div>
        <form onSubmit={crearUsuario}>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre completo</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej. Andrés Martínez"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Correo corporativo</label>
              <input
                type="email"
                className="form-input"
                placeholder="andres@ingsistemas.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Contraseña (se cifra en SHA-256)</label>
              <input
                type="password"
                className="form-input"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Rol en el sistema</label>
              <select
                className="form-select"
                value={rol}
                onChange={(e) => setRol(e.target.value)}
              >
                <option value="Cajero">Cajero</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            <UserPlus size={16} />
            Crear Usuario
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Usuarios Registrados</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td>
                    <strong>{u.nombre}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge badge-primary">
                      <Shield size={12} style={{ marginRight: '4px' }} />
                      {u.rol}
                    </span>
                  </td>
                  <td>
                    {u.estado === 'Activo' ? (
                      <span className="badge badge-success">Activo</span>
                    ) : (
                      <span className="badge badge-danger">Inactivo</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => cambiarEstado(u)}
                    >
                      <Power size={14} />
                      {u.estado === 'Activo' ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Usuarios;