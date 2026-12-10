import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react';

const formatCOP = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor || 0);

const CATEGORIAS = [
  'Tarjetas Gráficas',
  'Monitores',
  'Teclados',
  'Mouse',
  'Accesorios',
];

const formInicial = {
  codigo: '',
  nombre: '',
  categoria: 'Tarjetas Gráficas',
  precioCompra: '',
  precioVenta: '',
  stock: '',
  stockMinimo: 3,
};

const Inventario = () => {
  const user = JSON.parse(localStorage.getItem('inventra_user') || '{}');
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(formInicial);

  const cargarProductos = async () => {
    const res = await fetch('http://localhost:3001/productos');
    const data = await res.json();
    setProductos(data);
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm({
      ...formInicial,
      codigo: `ING-00${productos.length + 1}`,
    });
    setModalAbierto(true);
  };

  const abrirEditar = (prod) => {
    setEditandoId(prod.id);
    setForm({
      codigo: prod.codigo,
      nombre: prod.nombre,
      categoria: prod.categoria,
      precioCompra: prod.precioCompra,
      precioVenta: prod.precioVenta,
      stock: prod.stock,
      stockMinimo: prod.stockMinimo,
    });
    setModalAbierto(true);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      precioCompra: Number(form.precioCompra),
      precioVenta: Number(form.precioVenta),
      stock: Number(form.stock),
      stockMinimo: Number(form.stockMinimo),
    };

    if (editandoId) {
      await fetch(`http://localhost:3001/productos/${editandoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editandoId, ...payload }),
      });
    } else {
      await fetch('http://localhost:3001/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setModalAbierto(false);
    cargarProductos();
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto del inventario?')) {
      return;
    }
    await fetch(`http://localhost:3001/productos/${id}`, {
      method: 'DELETE',
    });
    cargarProductos();
  };

  const productosFiltrados = productos.filter((p) => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.codigo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCat =
      filtroCategoria === 'Todas' || p.categoria === filtroCategoria;
    return coincideTexto && coincideCat;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Gestión de Inventario</h1>
          <p>Control de existencias de hardware y accesorios tecnológicos</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
          <Plus size={18} />
          Nuevo Producto
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ position: 'relative', flex: '1', minWidth: '240px' }}>
            <Search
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
              type="text"
              className="form-input"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Buscar por código o nombre de producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            style={{ width: '220px' }}
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <option value="Todas">Todas las categorías</option>
            {CATEGORIAS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>P. Compra</th>
                <th>P. Venta</th>
                <th>Stock</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productosFiltrados.map((p) => {
                const bajo = Number(p.stock) <= Number(p.stockMinimo);
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.codigo}</strong>
                    </td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td>{formatCOP(p.precioCompra)}</td>
                    <td>
                      <strong>{formatCOP(p.precioVenta)}</strong>
                    </td>
                    <td>{p.stock} und</td>
                    <td>
                      {bajo ? (
                        <span className="badge badge-danger">Stock Bajo</span>
                      ) : (
                        <span className="badge badge-success">Disponible</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => abrirEditar(p)}
                          title="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        {user.rol === 'Administrador' && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleEliminar(p.id)}
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalAbierto && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editandoId ? 'Editar Producto' : 'Registrar Producto'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setModalAbierto(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleGuardar}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Código</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.codigo}
                    onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <select
                    className="form-select"
                    value={form.categoria}
                    onChange={(e) =>
                      setForm({ ...form, categoria: e.target.value })
                    }
                  >
                    {CATEGORIAS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Nombre del producto</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Precio Compra (COP)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.precioCompra}
                    onChange={(e) =>
                      setForm({ ...form, precioCompra: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Precio Venta (COP)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.precioVenta}
                    onChange={(e) =>
                      setForm({ ...form, precioVenta: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Stock Actual</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock Mínimo</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.stockMinimo}
                    onChange={(e) =>
                      setForm({ ...form, stockMinimo: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalAbierto(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventario;