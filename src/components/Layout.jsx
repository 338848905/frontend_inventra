import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
  Users,
  LogOut,
} from 'lucide-react';

const Layout = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('inventra_user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('inventra_user');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-brand-icon">
            <Boxes size={20} />
          </div>
          <div className="sidebar-brand-text">
            <h2>INVENTRA</h2>
            <span>ING Sistemas</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            <span>Panel General</span>
          </NavLink>

          <NavLink
            to="/ventas"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <ShoppingCart size={18} />
            <span>Ventas</span>
          </NavLink>

          <NavLink
            to="/inventario"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Package size={18} />
            <span>Inventario</span>
          </NavLink>

          <NavLink
            to="/caja"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Wallet size={18} />
            <span>Caja</span>
          </NavLink>

          {user.rol === 'Administrador' && (
            <NavLink
              to="/usuarios"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Users size={18} />
              <span>Usuarios y Roles</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline"
            style={{
              width: '100%',
              backgroundColor: 'transparent',
              color: '#F8FAFC',
              borderColor: 'rgba(255,255,255,0.18)',
            }}
          >
            <LogOut size={16} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div>
            <strong style={{ fontSize: '0.95rem' }}>
              Sistema de Gestión Comercial
            </strong>
          </div>
          <div className="user-pill">
            <span>{user.nombre || 'Usuario'}</span>
            <span className="user-role-tag">{user.rol || 'Invitado'}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;