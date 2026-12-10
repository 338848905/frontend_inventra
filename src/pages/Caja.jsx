import React, { useEffect, useState } from 'react';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Plus } from 'lucide-react';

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

const Caja = () => {
  const user = JSON.parse(localStorage.getItem('inventra_user') || '{}');
  const [movimientos, setMovimientos] = useState([]);
  const [tipo, setTipo] = useState('Egreso');
  const [concepto, setConcepto] = useState('');
  const [monto, setMonto] = useState('');

  const cargarMovimientos = async () => {
    const res = await fetch('http://localhost:3001/movimientosCaja');
    const data = await res.json();
    setMovimientos(data);
  };

  useEffect(() => {
    cargarMovimientos();
  }, []);

  const totalIngresos = movimientos
    .filter((m) => m.tipo === 'Ingreso' || m.tipo === 'Apertura')
    .reduce((acc, m) => acc + Number(m.monto || 0), 0);

  const totalEgresos = movimientos
    .filter((m) => m.tipo === 'Egreso')
    .reduce((acc, m) => acc + Number(m.monto || 0), 0);

  const saldoNeto = totalIngresos - totalEgresos;

  const registrarMovimiento = async (e) => {
    e.preventDefault();
    if (!concepto.trim() || Number(monto) <= 0) return;

    await fetch('http://localhost:3001/movimientosCaja', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fecha: obtenerFechaActual(),
        tipo,
        concepto: concepto.trim(),
        monto: Number(monto),
        usuario: user.nombre || 'Usuario',
      }),
    });

    setConcepto('');
    setMonto('');
    cargarMovimientos();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Control de Caja</h1>
          <p>Arqueo diario, apertura, ingresos por ventas y egresos operativos</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">
            <Wallet size={24} />
          </div>
          <div className="kpi-info">
            <span>Saldo Actual en Caja</span>
            <strong>{formatCOP(saldoNeto)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div
            className="kpi-icon"
            style={{ backgroundColor: '#DCFCE7', color: '#16A34A' }}
          >
            <ArrowUpCircle size={24} />
          </div>
          <div className="kpi-info">
            <span>Total Ingresos + Base</span>
            <strong>{formatCOP(totalIngresos)}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div
            className="kpi-icon"
            style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}
          >
            <ArrowDownCircle size={24} />
          </div>
          <div className="kpi-info">
            <span>Total Egresos</span>
            <strong>{formatCOP(totalEgresos)}</strong>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Registrar Movimiento Manual de Caja</h3>
        </div>
        <form onSubmit={registrarMovimiento}>
          <div className="form-grid" style={{ alignItems: 'end' }}>
            <div className="form-group">
              <label>Tipo de Movimiento</label>
              <select
                className="form-select"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                <option value="Apertura">Apertura de Caja</option>
                <option value="Ingreso">Ingreso Extra</option>
                <option value="Egreso">Egreso / Gasto</option>
              </select>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Concepto / Descripción</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej. Pago domicilio proveedor / Base inicial"
                value={concepto}
                onChange={(e) => setConcepto(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Monto (COP)</label>
              <input
                type="number"
                min="1"
                className="form-input"
                placeholder="50000"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
            Registrar Movimiento
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Historial de Movimientos de Caja</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Concepto</th>
                <th>Responsable</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              {movimientos
                .slice()
                .reverse()
                .map((m) => (
                  <tr key={m.id}>
                    <td>#{m.id}</td>
                    <td>{m.fecha}</td>
                    <td>
                      {m.tipo === 'Egreso' ? (
                        <span className="badge badge-danger">Egreso</span>
                      ) : m.tipo === 'Apertura' ? (
                        <span className="badge badge-primary">Apertura</span>
                      ) : (
                        <span className="badge badge-success">Ingreso</span>
                      )}
                    </td>
                    <td>{m.concepto}</td>
                    <td>{m.usuario}</td>
                    <td>
                      <strong
                        style={{
                          color: m.tipo === 'Egreso' ? '#DC2626' : '#16A34A',
                        }}
                      >
                        {m.tipo === 'Egreso' ? '-' : '+'} {formatCOP(m.monto)}
                      </strong>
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

export default Caja;