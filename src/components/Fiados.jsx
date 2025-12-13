import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import './Fiados.css';

function Fiados({ refresh }) {
  const [fiados, setFiados] = useState([]);
  const [fiadosPagados, setFiadosPagados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalFiado, setTotalFiado] = useState(0);
  const [mostrarPagados, setMostrarPagados] = useState(false);
  const [modalPago, setModalPago] = useState({ visible: false, fiado: null });

  useEffect(() => {
    cargarFiados();
  }, [refresh]);

  const cargarFiados = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/transacciones/fiados/pendientes`);
      setFiados(response.data);
      
      // Cargar fiados pagados
      const responsePagados = await axios.get(`${API_URL}/transacciones/fiados/pagados`);
      setFiadosPagados(responsePagados.data);
      
      // Calcular total fiado
      const total = response.data.reduce((sum, fiado) => sum + fiado.monto, 0);
      setTotalFiado(total);
      
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar fiados:', error);
      setLoading(false);
    }
  };

  const abrirModalPago = (fiado) => {
    setModalPago({ visible: true, fiado });
  };

  const cerrarModalPago = () => {
    setModalPago({ visible: false, fiado: null });
  };

  const marcarComoPagado = async (metodoPago) => {
    try {
      await axios.patch(`${API_URL}/transacciones/fiados/${modalPago.fiado._id}/pagar`, {
        metodoPagoReal: metodoPago
      });
      cerrarModalPago();
      cargarFiados();
      alert(`✅ Fiado marcado como pagado con ${metodoPago}. Ahora impacta en la caja.`);
    } catch (error) {
      console.error('Error al marcar como pagado:', error);
      alert('❌ Error al marcar el fiado como pagado');
    }
  };

  const formatMonto = (monto) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(monto);
  };

  const formatFecha = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calcularDiasTranscurridos = (fecha) => {
    const ahora = new Date();
    const fechaFiado = new Date(fecha);
    const diferencia = Math.floor((ahora - fechaFiado) / (1000 * 60 * 60 * 24));
    return diferencia;
  };

  if (loading) {
    return <div className="loading">Cargando fiados</div>;
  }

  return (
    <div className="fiados-container">
      <h2>📝 Gestión de Fiados</h2>

      <div className="toggle-buttons">
        <button 
          className={!mostrarPagados ? 'active' : ''}
          onClick={() => setMostrarPagados(false)}
        >
          ⏳ Pendientes ({fiados.length})
        </button>
        <button 
          className={mostrarPagados ? 'active' : ''}
          onClick={() => setMostrarPagados(true)}
        >
          ✅ Pagados ({fiadosPagados.length})
        </button>
      </div>

      {!mostrarPagados && (
        <>
          <div className="resumen-fiados">
            <div className="card-fiados total">
              <h3>💰 Total Fiado Pendiente</h3>
              <p className="monto-grande">{formatMonto(totalFiado)}</p>
              <p className="cantidad">{fiados.length} fiados pendientes</p>
            </div>
          </div>

          <div className="tabla-fiados">
            {fiados.length === 0 ? (
              <div className="sin-datos">
                <p>✅ No hay fiados pendientes</p>
                <p className="subtexto">Todos los fiados han sido pagados</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Categoría</th>
                    <th>Monto</th>
                    <th>Fecha Fiado</th>
                    <th>Días</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {fiados.map((fiado) => {
                    const dias = calcularDiasTranscurridos(fiado.fechaFiado);
                    return (
                      <tr key={fiado._id} className={dias > 7 ? 'alerta' : ''}>
                        <td className="cliente-nombre">
                          <strong>{fiado.cliente}</strong>
                        </td>
                        <td>
                          {fiado.categoria === 'quiniela' && '🎲 Quiniela'}
                          {fiado.categoria === 'palpito' && '🏆 Palpito'}
                          {fiado.categoria === 'casino' && '🎰 Casino'}
                        </td>
                        <td className="monto">{formatMonto(fiado.monto)}</td>
                        <td className="fecha">{formatFecha(fiado.fechaFiado)}</td>
                        <td className="dias">
                          <span className={`badge-dias ${dias > 7 ? 'urgente' : dias > 3 ? 'advertencia' : 'reciente'}`}>
                            {dias === 0 ? 'Hoy' : `${dias} ${dias === 1 ? 'día' : 'días'}`}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn-pagar"
                            onClick={() => abrirModalPago(fiado)}
                          >
                            ✅ Marcar Pagado
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {mostrarPagados && (
        <div className="tabla-fiados">
          <h3 style={{color: '#ffd700', marginBottom: '20px', textAlign: 'center'}}>
            Historial de Fiados Pagados
          </h3>
          {fiadosPagados.length === 0 ? (
            <div className="sin-datos">
              <p>No hay fiados pagados aún</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Categoría</th>
                  <th>Monto</th>
                  <th>Fecha Fiado</th>
                  <th>Fecha Pagado</th>
                  <th>Pagó con</th>
                </tr>
              </thead>
              <tbody>
                {fiadosPagados.map((fiado) => (
                  <tr key={fiado._id} className="pagado">
                    <td className="cliente-nombre">
                      <strong>{fiado.cliente}</strong>
                    </td>
                    <td>
                      {fiado.categoria === 'quiniela' && '🎲 Quiniela'}
                      {fiado.categoria === 'palpito' && '🏆 Palpito'}
                      {fiado.categoria === 'casino' && '🎰 Casino'}
                    </td>
                    <td className="monto">{formatMonto(fiado.monto)}</td>
                    <td className="fecha">{formatFecha(fiado.fechaFiado)}</td>
                    <td className="fecha">{formatFecha(fiado.fechaPago)}</td>
                    <td>
                      {fiado.metodoPagoReal === 'efectivo' ? '💵 Efectivo' : '🏦 Transferencia'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal de confirmación de pago */}
      {modalPago.visible && (
        <div className="modal-overlay" onClick={cerrarModalPago}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>¿Cómo se pagó el fiado?</h3>
            <p className="modal-cliente">Cliente: <strong>{modalPago.fiado.cliente}</strong></p>
            <p className="modal-monto">Monto: <strong>{formatMonto(modalPago.fiado.monto)}</strong></p>
            
            <div className="modal-buttons">
              <button 
                className="btn-modal efectivo"
                onClick={() => marcarComoPagado('efectivo')}
              >
                💵 Efectivo
              </button>
              <button 
                className="btn-modal transferencia"
                onClick={() => marcarComoPagado('transferencia')}
              >
                🏦 Transferencia
              </button>
            </div>
            
            <button className="btn-cancelar" onClick={cerrarModalPago}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="info-fiados">
        <h3>ℹ️ Información</h3>
        <ul>
          <li>Los fiados <strong>NO impactan</strong> en la caja hasta que sean marcados como pagados</li>
          <li>Al marcar como pagado, se registrará con la <strong>fecha actual</strong> en el historial</li>
          <li>Los fiados con más de 7 días se destacan en color rojo</li>
        </ul>
      </div>
    </div>
  );
}

export default Fiados;