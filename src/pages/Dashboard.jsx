import React, { useEffect, useState } from 'react';
import {
  DollarSign,
  Package,
  AlertTriangle,
  Wallet,
  TrendingUp,
} from 'lucide-react';

const formatCOP = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor || 0);

const Dashboard = () => {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [resProd, resVent, resCaja] = await Promise.all([
          fetch('http://localhost:3001/productos'),
          fetch('http://localhost:3001/ventas'),
          fetch('http://localhost:3001/movimientosCaja'),
        ]);
        const [dataProd, dataVent, dataCaja] = await Promise.all([
          resProd.json(),
          resVent.json(),
          resCaja.json(),
        ]);
        setProductos(dataProd);
        setVentas(dataVent);
        setMovimientos(dataCaja);
      } catch (error) {
        console.error('Error cargando resumen:', error);
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  const totalVentas = ventas.reduce((acc, v) => acc + Number(v.total || 0), 0);
  const productosStockBajo = productos.filter(
    (p) => Number(p.stock) <= Number(p.stockMinimo)
  );
  const saldoCaja = movimientos.reduce((acc, m) => {
    if (m.tipo === 'Egreso') return acc - Number(m.monto || 0);
    return acc + Number(m.monto || 0);
  }, 0);

  if (loading) {
    return <p>Cargando indicadores de INVENTRA...</p>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Panel General</h1>
          <p>Resumen operativo en tiempo real de ING Sistemas</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">
            <DollarSign size={24} />
          </div>
          <div className="kpi-info">
            <span>Ventas Totales</span>
            <strong>{formatCOP(totalVentas)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">
            <Wallet size={24} />
          </div>
          <div className="kpi-info">
            <span>Saldo en Caja</span>
            <strong>{formatCOP(saldoCaja)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">
            <Package size={24} />
          </div>
          <div className="kpi-info">
            <span>Referencias en Catálogo</span>
            <strong>{productos.length} productos</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div
            className="kpi-icon"
            style={{
              backgroundColor:
                productosStockBajo.length > 0 ? '#FEE2E2' : '#E8F6F1',
              color: productosStockBajo.length > 0 ? '#DC2626' : '#1D9E75',
            }}
          >
            <AlertTriangle size={24} />
          </div>
          <div className="kpi-info">
            <span>Alertas de Stock Bajo</span>
            <strong>{productosStockBajo.length} alertas</strong>
          </div>
        </div>
      </div>

      <div className="pos-grid">
        <div className="card">
          <div className="card-header">
            <h3>
              <TrendingUp
                size={18}
                style={{ verticalAlign: 'middle', marginRight: '0.4rem' }}
              />
              Últimas Ventas Registradas
            </h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Método</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {ventas
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map((v) => (
                    <tr key={v.id}>
                      <td>#{v.id}</td>
                      <td>{v.fecha}</td>
                      <td>{v.cliente}</td>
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

        <div className="card">
          <div className="card-header">
            <h3>Productos con Stock Bajo</h3>
          </div>
          {productosStockBajo.length === 0 ? (
            <p style={{ color: '#64748B', fontSize: '0.9rem' }}>
              Todos los productos tienen existencias por encima del mínimo.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Producto</th>
                    <th>Stock</th>
                    <th>Mínimo</th>
                  </tr>
                </thead>
                <tbody>
                  {productosStockBajo.map((p) => (
                    <tr key={p.id}>
                      <td>{p.codigo}</td>
                      <td>{p.nombre}</td>
                      <td>
                        <span className="badge badge-danger">{p.stock} und</span>
                      </td>
                      <td>{p.stockMinimo} und</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;