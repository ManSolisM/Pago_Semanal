import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { format, startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Dashboard() {
  const { employees, workRecords, paymentHistory, dayValue, getPendingTotalForEmployee, getUnpaidDaysForEmployee } = useApp();

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

  const thisWeekRecords = workRecords.filter(r => {
    const d = parseISO(r.date);
    return isWithinInterval(d, { start: weekStart, end: weekEnd });
  });

  const totalPendingAmount = employees.reduce((sum, e) => sum + getPendingTotalForEmployee(e.id), 0);
  const totalUnpaidDays = employees.reduce((sum, e) => sum + getUnpaidDaysForEmployee(e.id).length, 0);
  const totalPaid = paymentHistory.reduce((sum, p) => sum + p.totalAmount, 0);

  const recentRecords = [...workRecords]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Empleados activos</div>
          <div className="stat-value amber">{employees.filter(e => e.active).length}</div>
          <div className="stat-sub">en el sistema</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Registros esta semana</div>
          <div className="stat-value">{thisWeekRecords.length}</div>
          <div className="stat-sub">
            {format(weekStart, 'dd/MM', { locale: es })} – {format(weekEnd, 'dd/MM', { locale: es })}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Días pendientes de pago</div>
          <div className="stat-value amber">{totalUnpaidDays}</div>
          <div className="stat-sub">en todos los empleados</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total por cobrar</div>
          <div className="stat-value green">${totalPendingAmount.toLocaleString()}</div>
          <div className="stat-sub">a ${dayValue}/día</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total pagado histórico</div>
          <div className="stat-value">${totalPaid.toLocaleString()}</div>
          <div className="stat-sub">{paymentHistory.length} pagos realizados</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total registros</div>
          <div className="stat-value">{workRecords.length}</div>
          <div className="stat-sub">en todo el historial</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon" />ACCIONES RÁPIDAS</div>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/registro" className="btn btn-primary btn-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Registrar Trabajo
          </Link>
          <Link to="/pagos" className="btn btn-secondary btn-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
            Gestionar Pagos
          </Link>
          <Link to="/reportes" className="btn btn-secondary btn-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            Ver Reportes
          </Link>
          <Link to="/empleados" className="btn btn-secondary btn-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Empleados
          </Link>
        </div>
      </div>

      {/* Per-employee summary */}
      {employees.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon" />RESUMEN POR EMPLEADO</div>
            <Link to="/pagos" className="btn btn-secondary btn-sm">Ver pagos</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th>Días sin pagar</th>
                  <th>Pendiente</th>
                  <th>Pagos realizados</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {employees.filter(e => e.active).map(emp => {
                  const unpaid = getUnpaidDaysForEmployee(emp.id);
                  const pending = getPendingTotalForEmployee(emp.id);
                  const paid = paymentHistory.filter(p => p.employeeId === emp.id).length;
                  return (
                    <tr key={emp.id}>
                      <td style={{ fontWeight: 600 }}>{emp.name}</td>
                      <td style={{ fontFamily: "'DM Mono', monospace" }}>{unpaid.length}</td>
                      <td style={{ color: pending > 0 ? 'var(--amber)' : 'var(--text-muted)', fontFamily: "'DM Mono', monospace", fontWeight: 600 }}>
                        ${pending.toLocaleString()}
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontFamily: "'DM Mono', monospace" }}>{paid}</td>
                      <td>
                        {unpaid.length === 0
                          ? <span className="badge badge-paid">Al día</span>
                          : <span className="badge badge-pending">{unpaid.length} día{unpaid.length > 1 ? 's' : ''} pend.</span>
                        }
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent records */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon" />ÚLTIMOS REGISTROS</div>
          <Link to="/registro" className="btn btn-secondary btn-sm">+ Nuevo</Link>
        </div>
        {recentRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>Sin registros aún. Empieza registrando el trabajo del día.</p>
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
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {recentRecords.map(r => (
                  <RecentRow key={r.id} record={r} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function RecentRow({ record }) {
  const { getEmployeeById, getLandById } = useApp();
  const emp = getEmployeeById(record.employeeId);
  const land = getLandById(record.landId);
  return (
    <tr>
      <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{record.date}</td>
      <td>{emp?.name || '—'}</td>
      <td style={{ color: 'var(--text-muted)' }}>{land?.name || '—'}</td>
      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {record.activity}
      </td>
      <td>
        <span className={`badge badge-${record.status}`}>
          {record.status === 'pending' ? 'Pendiente' : record.status === 'confirmed' ? 'Confirmado' : 'Pagado'}
        </span>
      </td>
    </tr>
  );
}
