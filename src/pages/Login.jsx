import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boxes, Lock, Mail } from 'lucide-react';

async function hashSHA256(texto) {
  const encoder = new TextEncoder();
  const data = encoder.encode(texto);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@ingsistemas.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(
        `http://localhost:3001/usuarios?email=${encodeURIComponent(email.trim())}`
      );
      if (!res.ok) {
        throw new Error('No se pudo conectar con el servidor de datos.');
      }

      const usuarios = await res.json();
      if (usuarios.length === 0) {
        setError('Correo o contraseña incorrectos.');
        setLoading(false);
        return;
      }

      const usuario = usuarios[0];
      if (usuario.estado !== 'Activo') {
        setError('Este usuario se encuentra inactivo. Contacte al administrador.');
        setLoading(false);
        return;
      }

      const passwordHash = await hashSHA256(password);
      if (usuario.passwordHash !== passwordHash) {
        setError('Correo o contraseña incorrectos.');
        setLoading(false);
        return;
      }

      const sesion = {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      };

      localStorage.setItem('inventra_user', JSON.stringify(sesion));
      navigate('/');
    } catch (err) {
      setError(
        'Error de conexión. Verifica que JSON Server esté corriendo en el puerto 3001.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <Boxes size={28} />
          </div>
          <h1>INVENTRA</h1>
          <p>ING Sistemas · Gestión de Ventas, Inventario y Caja</p>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Correo electrónico</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748B',
                }}
              />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '2.3rem' }}
                placeholder="usuario@ingsistemas.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748B',
                }}
              />
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '2.3rem' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Verificando...' : 'Ingresar al sistema'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid #E2E8F0',
            fontSize: '0.78rem',
            color: '#64748B',
          }}
        >
          <strong>Accesos de prueba (clave: 123456):</strong>
          <div>Admin: admin@ingsistemas.com</div>
          <div>Cajero: cajero@ingsistemas.com</div>
        </div>
      </div>
    </div>
  );
};

export default Login;