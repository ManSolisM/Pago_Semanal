import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

export default function WorkRecord() {
  const { employees, lands, workRecords, addWorkRecord, confirmWorkRecord, deleteWorkRecord, getEmployeeById, getLandById } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    employeeId: '',
    landId: '',
    activity: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const activeEmployees = employees.filter(e => e.active);
  const activeLands = lands.filter(l => l.active);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.employeeId) return setError('Selecciona un empleado');
    if (!form.landId) return setError('Selecciona un terreno');
    if (!form.activity.trim()) return setError('Ingresa la actividad realizada');

    // Check duplicate
    const dup = workRecords.find(r => r.employeeId === form.employeeId && r.date === form.date && r.status !== 'paid');
    if (dup) return setError('Ya existe un registro para este empleado en esa fecha sin pagar.');

    setError('');
    addWorkRecord(form);
    setSuccess(`✓ Registro guardado para ${getEmployeeById(form.employeeId)?.name}`);
    setForm(f => ({ ...f, activity: '', notes: '' }));
    setTimeout(() => setSuccess(''), 3000);
  };

  // Pending confirmation records
  const pendingRecords = [...workRecords]
    .filter(r => r.status === 'pending')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div>
      {/* Form */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon" />NUEVO REGISTRO</div>
        </div>

        {activeEmployees.length === 0 || activeLands.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">⚠️</div>
            <p>
              {activeEmployees.length === 0
                ? 'Primero agrega empleados en la sección de Empleados.'
                : 'Primero agrega terrenos en la sección de Empleados.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Empleado *</label>
                <select name="employeeId" className="form-select" value={form.employeeId} onChange={handleChange}>
                  <option value="">Seleccionar...</option>
                  {activeEmployees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Terreno *</label>
                <select name="landId" className="form-select" value={form.landId} onChange={handleChange}>
                  <option value="">Seleccionar...</option>
                  {activeLands.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Actividad realizada *</label>
              <input
                type="text"
                name="activity"
                className="form-input"
                placeholder="Ej: Limpieza de área, siembra, fumigación..."
                value={form.activity}
                onChange={handleChange}
              />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Fecha *</label>
                <input type="date" name="date" className="form-input" value={form.date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Notas adicionales</label>
                <input
                  type="text"
                  name="notes"
                  className="form-input"
                  placeholder="Opcional..."
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>
            </div>

            {error && (
              <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: 'var(--radius)', padding: '10px 14px', color: 'var(--red)', marginBottom: 16, fontSize: 13 }}>
                {error}
              </div>
            )}
            {success && (
              <div style={{ background: 'var(--green-dim)', border: '1px solid var(--green)', borderRadius: 'var(--radius)', padding: '10px 14px', color: 'var(--green)', marginBottom: 16, fontSize: 13 }}>
                {success}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20,6 9,17 4,12" />
              </svg>
              Confirmar Registro
            </button>
          </form>
        )}
      </div>

      {/* Pending confirmation */}
      {pendingRecords.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <span className="card-title-icon" style={{ background: 'var(--yellow)' }} />
              PENDIENTES DE CONFIRMACIÓN
              <span className="badge badge-pending">{pendingRecords.length}</span>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Empleado</th>
                  <th>Terreno</th>
                  <th>Actividad</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pendingRecords.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{r.date}</td>
                    <td style={{ fontWeight: 600 }}>{getEmployeeById(r.employeeId)?.name || '—'}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{getLandById(r.landId)?.name || '—'}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.activity}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => confirmWorkRecord(r.id)}>
                          ✓ Confirmar
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteWorkRecord(r.id)}>
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All records */}
      <AllRecordsTable />
    </div>
  );
}

function AllRecordsTable() {
  const { workRecords, employees, lands, getEmployeeById, getLandById, deleteWorkRecord, confirmWorkRecord } = useApp();
  const [filterEmp, setFilterEmp] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const filtered = [...workRecords]
    .filter(r => (!filterEmp || r.employeeId === filterEmp) && (!filterStatus || r.status === filterStatus))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon" />TODOS LOS REGISTROS ({filtered.length})</div>
      </div>
      <div className="filters-bar">
        <select className="form-select" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
          <option value="">Todos los empleados</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="pending">Pendiente</option>
          <option value="confirmed">Confirmado</option>
          <option value="paid">Pagado</option>
        </select>
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>Sin registros con estos filtros.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Empleado</th>
                <th>Terreno</th>
                <th>Actividad</th>
                <th>Notas</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>
                  <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{r.date}</td>
                  <td style={{ fontWeight: 600 }}>{getEmployeeById(r.employeeId)?.name || '—'}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{getLandById(r.landId)?.name || '—'}</td>
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.activity}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.notes || '—'}</td>
                  <td>
                    <span className={`badge badge-${r.status}`}>
                      {r.status === 'pending' ? 'Pendiente' : r.status === 'confirmed' ? 'Confirmado' : 'Pagado'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {r.status === 'pending' && (
                        <button className="btn btn-success btn-sm" onClick={() => confirmWorkRecord(r.id)}>✓</button>
                      )}
                      {r.status !== 'paid' && (
                        <button className="btn btn-danger btn-sm" onClick={() => deleteWorkRecord(r.id)}>✕</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
