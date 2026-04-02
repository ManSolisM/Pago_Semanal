import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Employees() {
  const { employees, lands, addEmployee, updateEmployee, deleteEmployee, addLand, updateLand, deleteLand, workRecords } = useApp();
  const [tab, setTab] = useState('employees');
  const [empName, setEmpName] = useState('');
  const [landName, setLandName] = useState('');
  const [editEmp, setEditEmp] = useState(null);
  const [editLand, setEditLand] = useState(null);
  const [error, setError] = useState('');

  // EMPLOYEES
  const handleAddEmployee = (e) => {
    e.preventDefault();
    const name = empName.trim();
    if (!name) return setError('Ingresa un nombre');
    if (employees.find(em => em.name.toLowerCase() === name.toLowerCase())) return setError('Ya existe este empleado');
    addEmployee(name);
    setEmpName('');
    setError('');
  };

  const handleUpdateEmployee = (e) => {
    e.preventDefault();
    if (!editEmp.name.trim()) return;
    updateEmployee(editEmp.id, { name: editEmp.name });
    setEditEmp(null);
  };

  const handleDeleteEmployee = (id) => {
    const hasRecords = workRecords.some(r => r.employeeId === id);
    if (hasRecords && !window.confirm('Este empleado tiene registros. ¿Desactivar en lugar de eliminar?')) return;
    if (hasRecords) {
      updateEmployee(id, { active: false });
    } else {
      deleteEmployee(id);
    }
  };

  // LANDS
  const handleAddLand = (e) => {
    e.preventDefault();
    const name = landName.trim();
    if (!name) return;
    if (lands.find(l => l.name.toLowerCase() === name.toLowerCase())) return;
    addLand(name);
    setLandName('');
  };

  const handleUpdateLand = (e) => {
    e.preventDefault();
    if (!editLand.name.trim()) return;
    updateLand(editLand.id, { name: editLand.name });
    setEditLand(null);
  };

  const handleDeleteLand = (id) => {
    const hasRecords = workRecords.some(r => r.landId === id);
    if (hasRecords) {
      updateLand(id, { active: false });
    } else {
      deleteLand(id);
    }
  };

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
        {[['employees', 'Empleados'], ['lands', 'Terrenos']].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: tab === key ? '2px solid var(--amber)' : '2px solid transparent',
              color: tab === key ? 'var(--amber)' : 'var(--text-muted)',
              padding: '10px 20px',
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              letterSpacing: 2,
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'employees' && (
        <>
          {/* Add employee */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon" />AGREGAR EMPLEADO</div>
            </div>
            <form onSubmit={handleAddEmployee} style={{ display: 'flex', gap: 12 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Nombre completo del empleado"
                value={empName}
                onChange={e => { setEmpName(e.target.value); setError(''); }}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary">+ Agregar</button>
            </form>
            {error && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 8 }}>{error}</div>}
          </div>

          {/* Employee list */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon" />LISTA DE EMPLEADOS ({employees.length})</div>
            </div>
            {employees.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">👷</div>
                <p>Sin empleados registrados. Agrega el primero arriba.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Días registrados</th>
                      <th>Estado</th>
                      <th>Registrado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map(emp => {
                      const empRecords = workRecords.filter(r => r.employeeId === emp.id);
                      return (
                        <tr key={emp.id}>
                          <td>
                            {editEmp?.id === emp.id ? (
                              <form onSubmit={handleUpdateEmployee} style={{ display: 'flex', gap: 6 }}>
                                <input
                                  type="text"
                                  className="form-input"
                                  value={editEmp.name}
                                  onChange={e => setEditEmp(v => ({ ...v, name: e.target.value }))}
                                  style={{ flex: 1 }}
                                  autoFocus
                                />
                                <button type="submit" className="btn btn-primary btn-sm">✓</button>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditEmp(null)}>✕</button>
                              </form>
                            ) : (
                              <span style={{ fontWeight: 600, color: emp.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                {emp.name}
                              </span>
                            )}
                          </td>
                          <td style={{ fontFamily: "'DM Mono', monospace" }}>{empRecords.length}</td>
                          <td>
                            <span className={`badge ${emp.active ? 'badge-confirmed' : 'badge-pending'}`}>
                              {emp.active ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--text-muted)' }}>
                            {emp.createdAt?.slice(0, 10) || '—'}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {editEmp?.id !== emp.id && (
                                <button className="btn btn-secondary btn-sm" onClick={() => setEditEmp(emp)}>✎ Editar</button>
                              )}
                              {emp.active ? (
                                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEmployee(emp.id)}>
                                  {workRecords.some(r => r.employeeId === emp.id) ? 'Desactivar' : 'Eliminar'}
                                </button>
                              ) : (
                                <button className="btn btn-success btn-sm" onClick={() => updateEmployee(emp.id, { active: true })}>
                                  Reactivar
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
            )}
          </div>
        </>
      )}

      {tab === 'lands' && (
        <>
          {/* Add land */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon" />AGREGAR TERRENO</div>
            </div>
            <form onSubmit={handleAddLand} style={{ display: 'flex', gap: 12 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Nombre del terreno o parcela"
                value={landName}
                onChange={e => setLandName(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary">+ Agregar</button>
            </form>
          </div>

          {/* Land list */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon" />LISTA DE TERRENOS ({lands.length})</div>
            </div>
            {lands.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🌱</div>
                <p>Sin terrenos registrados. Agrega el primero arriba.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Registros</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lands.map(land => {
                      const landRecords = workRecords.filter(r => r.landId === land.id);
                      return (
                        <tr key={land.id}>
                          <td>
                            {editLand?.id === land.id ? (
                              <form onSubmit={handleUpdateLand} style={{ display: 'flex', gap: 6 }}>
                                <input
                                  type="text"
                                  className="form-input"
                                  value={editLand.name}
                                  onChange={e => setEditLand(v => ({ ...v, name: e.target.value }))}
                                  style={{ flex: 1 }}
                                  autoFocus
                                />
                                <button type="submit" className="btn btn-primary btn-sm">✓</button>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditLand(null)}>✕</button>
                              </form>
                            ) : (
                              <span style={{ fontWeight: 600, color: land.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                {land.name}
                              </span>
                            )}
                          </td>
                          <td style={{ fontFamily: "'DM Mono', monospace" }}>{landRecords.length}</td>
                          <td>
                            <span className={`badge ${land.active ? 'badge-confirmed' : 'badge-pending'}`}>
                              {land.active ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {editLand?.id !== land.id && (
                                <button className="btn btn-secondary btn-sm" onClick={() => setEditLand(land)}>✎ Editar</button>
                              )}
                              {land.active ? (
                                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteLand(land.id)}>
                                  {workRecords.some(r => r.landId === land.id) ? 'Desactivar' : 'Eliminar'}
                                </button>
                              ) : (
                                <button className="btn btn-success btn-sm" onClick={() => updateLand(land.id, { active: true })}>
                                  Reactivar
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
            )}
          </div>
        </>
      )}
    </div>
  );
}
