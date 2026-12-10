import React, { useEffect, useState } from 'react';
import { ShoppingCart, Plus, Trash2, CheckCircle } from 'lucide-react';

const formatCOP = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor || 0);

const obtenerFechaActual = () => {
  const ahora = new Date();
  const yyyy = ahora.getFullYear();
  const mm = String(ahora.getMonth() + 1).padStart(2, '0');
  const dd = String(ahora.getDate()).padStart(2, '0');
  const hh = String(ahora.getHours()).padStart(2, '0');
  const min = String(ahora.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
};

const Ventas = () => {
  const user = JSON.parse(localStorage.getItem('inventra_user') || '{}');
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);
  const [cliente, setCliente] = useState('Mostrador General');
  const [documentoCliente, setDocumentoCliente] = useState('222222222');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = async () => {
    const [resProd, resVent] = await Promise.all([
      fetch('http://localhost:3001/productos'),
      fetch('http://localhost:3001/ventas'),
    ]);
    const [dataProd, dataVent] = await Promise.all([
      resProd.json(),
      resVent.json(),
    ]);
    setProductos(dataProd);
    setVentas(dataVent);
    if (dataProd.length > 0 && !productoSeleccionado) {
      setProductoSeleccionado(dataProd[0].id);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const agregarAlCarrito = () => {
    const prod = productos.find((p) => String(p.id) === String(productoSeleccionado));
    if (!prod) return;

    const cant = Number(cantidad);
    if (cant <= 0) return;

    const existente = carrito.find((item) => item.productoId === prod.id);
    const cantidadTotal = (existente ? existente.cantidad : 0) + cant;

    if (cantidadTotal > prod.stock) {
      alert(`Stock insuficiente. Solo hay ${prod.stock} unidades disponibles.`);
      return;
    }

    if (existente) {
      setCarrito(
        carrito.map((item) =>
          item.productoId === prod.id
            ? {
                ...item,
                cantidad: cantidadTotal,
                subtotal: cantidadTotal * prod.precioVenta,
              }
            : item
        )
      );
    } else {
      setCarrito([
        ...carrito,
        {
          productoId: prod.id,
          nombre: prod.nombre,
          cantidad: cant,
          precioUnitario: prod.precioVenta,
          subtotal: cant * prod.precioVenta,
        },
      ]);
    }
    setCantidad(1);
  };

  const quitarDelCarrito = (productoId) => {
    setCarrito(carrito.filter((item) => item.productoId !== productoId));
  };

  const totalVenta = carrito.reduce((acc, item) => acc + item.subtotal, 0);

  const registrarVenta = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) {
      alert('Agrega al menos un producto al detalle de venta.');
      return;
    }

    const fecha = obtenerFechaActual();
    const nuevaVenta = {
      fecha,
      cliente,
      documentoCliente,
      vendedor: user.nombre || 'Vendedor',
      metodoPago,
      items: carrito,
      total: totalVenta,
    };

    const resVenta = await fetch('http://localhost:3001/ventas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaVenta),
    });
    const ventaGuardada = await resVenta.json();

    // Descontar stock en inventario
    for (const item of carrito) {
      const prodActual = productos.find((p) => String(p.id) === String(item.productoId));
      if (prodActual) {
        await fetch(`http://localhost:3001/productos/${prodActual.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stock: Math.max(0, Number(prodActual.stock) - Number(item.cantidad)),
          }),
        });
      }
    }

    // Registrar ingreso automático en Caja
    await fetch('http://localhost:3001/movimientosCaja', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fecha,
        tipo: 'Ingreso',
        concepto: `Venta #${ventaGuardada.id} - ${cliente}`,
        monto: totalVenta,
        usuario: user.nombre || 'Vendedor',
      }),
    });

    setCarrito([]);
    setCliente('Mostrador General');
    setDocumentoCliente('222222222');
    setMensaje(`Venta #${ventaGuardada.id} registrada e ingresada a caja.`);
    setTimeout(() => setMensaje(''), 4000);
    cargarDatos();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Módulo de Ventas (POS)</h1>
          <p>Facturación en tienda con descuento automático de inventario y registro en caja</p>
        </div>
      </div>

      {mensaje && (
        <div
          style={{
            backgroundColor: '#DCFCE7',
            color: '#166534',
            padding: '0.85rem 1rem',
            borderRadius: '8px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
          }}
        >
          <CheckCircle size={18} />
          {mensaje}
        </div>
      )}

      <div className="pos-grid">
        <div className="card">
          <div className="card-header">
            <h3>Seleccionar Productos</h3>
          </div>

          <div className="form-grid" style={{ alignItems: 'end' }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Producto disponible</label>
              <select
                className="form-select"
                value={productoSeleccionado}
                onChange={(e) => setProductoSeleccionado(e.target.value)}
              >
                {productos.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    {p.codigo} - {p.nombre} ({formatCOP(p.precioVenta)} | Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Cantidad</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={agregarAlCarrito}
            style={{ marginBottom: '1.25rem' }}
          >
            <Plus size={16} />
            Agregar al detalle
          </button>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>P. Unitario</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {carrito.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: '#64748B' }}>
                      No hay productos agregados a esta venta.
                    </td>
                  </tr>
                ) : (
                  carrito.map((item) => (
                    <tr key={item.productoId}>
                      <td>{item.nombre}</td>
                      <td>{item.cantidad}</td>
                      <td>{formatCOP(item.precioUnitario)}</td>
                      <td>
                        <strong>{formatCOP(item.subtotal)}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => quitarDelCarrito(item.productoId)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>
              <ShoppingCart
                size={18}
                style={{ verticalAlign: 'middle', marginRight: '0.4rem' }}
              />
              Resumen de Facturación
            </h3>
          </div>

          <form onSubmit={registrarVenta}>
            <div className="form-group">
              <label>Nombre del Cliente</label>
              <input
                type="text"
                className="form-input"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Documento / NIT</label>
              <input
                type="text"
                className="form-input"
                value={documentoCliente}
                onChange={(e) => setDocumentoCliente(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Método de Pago</label>
              <select
                className="form-select"
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Tarjeta">Tarjeta Débito / Crédito</option>
              </select>
            </div>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                padding: '1rem',
                borderRadius: '10px',
                margin: '1.25rem 0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontWeight: 600, color: '#64748B' }}>TOTAL A PAGAR:</span>
              <strong style={{ fontSize: '1.45rem', color: '#1D9E75' }}>
                {formatCOP(totalVenta)}
              </strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.75rem' }}
            >
              Confirmar y Registrar Venta
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Historial de Ventas</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th># Venta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Documento</th>
                <th>Vendedor</th>
                <th>Método</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas
                .slice()
                .reverse()
                .map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>#{v.id}</strong>
                    </td>
                    <td>{v.fecha}</td>
                    <td>{v.cliente}</td>
                    <td>{v.documentoCliente}</td>
                    <td>{v.vendedor}</td>
                    <td>
                      <span className="badge badge-primary">{v.metodoPago}</span>
                    </td>
                    <td>
                      <strong>{formatCOP(v.total)}</strong>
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

export default Ventas;