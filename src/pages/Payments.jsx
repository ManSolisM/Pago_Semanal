import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  startOfWeek, endOfWeek, eachDayOfInterval, format,
  parseISO, isWithinInterval, subWeeks, addWeeks, startOfMonth, endOfMonth
} from 'date-fns';
import { es } from 'date-fns/locale';

const WEEK_START = 1; // Monday

function getWeekDates(referenceDate) {
  const start = startOfWeek(referenceDate, { weekStartsOn: WEEK_START });
  const end = endOfWeek(referenceDate, { weekStartsOn: WEEK_START });
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
}

export default function Payments() {
  const {
    employees, workRecords, paymentHistory, dayValue, setDayValue,
    markWeekPaid, getEmployeeById
  } = useApp();

  const [weekRef, setWeekRef] = useState(new Date());
  const [confirmModal, setConfirmModal] = useState(null); // { employeeId, weekDates, days, total }
  const [tab, setTab] = useState('week'); // 'week' | 'history'

  const weekDates = getWeekDates(weekRef);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];

  const activeEmployees = employees.filter(e => e.active);

  const getEmployeeWeekData = (empId) => {
    const records = workRecords.filter(r =>
      r.employeeId === empId && weekDates.includes(r.date)
    );
    const unpaidRecords = records.filter(r => r.status !== 'paid');
    const paidRecords = records.filter(r => r.status === 'paid');
    return {
      total: records.length,
      unpaid: unpaidRecords.length,
      paid: paidRecords.length,
      records,
      unpaidRecords,
    };
  };

  const isWeekPaidForEmployee = (empId) => {
    const data = getEmployeeWeekData(empId);
    return data.total > 0 && data.unpaid === 0;
  };

  const handleMarkPaid = (empId) => {
    const data = getEmployeeWeekData(empId);
    if (data.unpaid === 0) return;
    setConfirmModal({
      employeeId: empId,
      employeeName: getEmployeeById(empId)?.name,
      weekDates,
      days: data.unpaid,
      total: data.unpaid * dayValue,
    });
  };

  const confirmPayment = () => {
    if (!confirmModal) return;
    markWeekPaid(confirmModal.employeeId, confirmModal.weekDates);
    setConfirmModal(null);
  };

  const totalWeekPending = activeEmployees.reduce((sum, e) => {
    const d = getEmployeeWeekData(e.id);
    return sum + d.unpaid * dayValue;
  }, 0);

  const totalWeekDays = activeEmployees.reduce((sum, e) => {
    const d = getEmployeeWeekData(e.id);
    return sum + d.unpaid;
  }, 0);

  return (
    <div>
      {/* Day value config */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div>
            <div className="form-label">Valor por día de trabajo</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>$</span>
              <input
                type="number"
                value={dayValue}
                onChange={e => setDayValue(e.target.value)}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  padding: '8px 12px',
                  color: 'var(--amber)',
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 28,
                  width: 140,
                  outline: 'none',
                  letterSpacing: 1,
                }}
              />
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <div className="stat-card" style={{ flex: 1, minWidth: 120 }}>
              <div className="stat-label">Esta semana a pagar</div>
              <div className="stat-value amber" style={{ fontSize: 26 }}>${totalWeekPending.toLocaleString()}</div>
              <div className="stat-sub">{totalWeekDays} días pendientes</div>
            </div>
            <div className="stat-card" style={{ flex: 1, minWidth: 120 }}>
              <div className="stat-label">Pagos totales históricos</div>
              <div className="stat-value" style={{ fontSize: 26 }}>${paymentHistory.reduce((s,p)=>s+p.totalAmount,0).toLocaleString()}</div>
              <div className="stat-sub">{paymentHistory.length} transacciones</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
        {['week', 'history'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: tab === t ? '2px solid var(--amber)' : '2px solid transparent',
              color: tab === t ? 'var(--amber)' : 'var(--text-muted)',
              padding: '10px 20px',
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              letterSpacing: 2,
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {t === 'week' ? 'Pago Semanal' : 'Historial de Pagos'}
          </button>
        ))}
      </div>

      {tab === 'week' && (
        <>
          {/* Week navigation */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button className="btn btn-secondary" onClick={() => setWeekRef(d => subWeeks(d, 1))}>← Anterior</button>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 2, color: 'var(--amber)' }}>
                  SEMANA {format(parseISO(weekStart), 'dd/MM', { locale: es })} — {format(parseISO(weekEnd), 'dd/MM/yyyy', { locale: es })}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: "'DM Mono', monospace" }}>
                  {format(parseISO(weekStart), "EEEE", { locale: es }).toUpperCase()} a {format(parseISO(weekEnd), "EEEE", { locale: es }).toUpperCase()}
                </div>
              </div>
              <button className="btn btn-secondary" onClick={() => setWeekRef(d => addWeeks(d, 1))}>Siguiente →</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setWeekRef(new Date())}>Hoy</button>
            </div>

            {/* Week calendar strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginTop: 16 }}>
              {weekDates.map(date => {
                const dayRecords = workRecords.filter(r => r.date === date);
                const isPaid = dayRecords.length > 0 && dayRecords.every(r => r.status === 'paid');
                const hasPending = dayRecords.some(r => r.status === 'pending');
                const hasConfirmed = dayRecords.some(r => r.status === 'confirmed' || r.status === 'pending');
                const d = parseISO(date);
                const isToday = format(new Date(), 'yyyy-MM-dd') === date;

                return (
                  <div key={date} style={{
                    background: isPaid ? 'var(--blue-dim)' : hasConfirmed ? 'var(--green-dim)' : 'var(--bg-secondary)',
                    border: `1px solid ${isPaid ? 'var(--blue)' : hasConfirmed ? 'var(--green)' : isToday ? 'var(--amber)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    padding: '8px 4px',
                    textAlign: 'center',
                  }}>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 }}>
                      {format(d, 'EEE', { locale: es }).toUpperCase()}
                    </div>
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: isToday ? 'var(--amber)' : 'var(--text-primary)' }}>
                      {format(d, 'dd')}
                    </div>
                    <div style={{ fontSize: 11, color: isPaid ? 'var(--blue)' : hasConfirmed ? 'var(--green)' : 'var(--text-muted)' }}>
                      {dayRecords.length > 0 ? `${dayRecords.length} reg.` : '—'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Employee payment cards */}
          {activeEmployees.length === 0 ? (
            <div className="empty-state">
              <p>No hay empleados registrados.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {activeEmployees.map(emp => {
                const data = getEmployeeWeekData(emp.id);
                const isPaid = data.total > 0 && data.unpaid === 0;
                const hasWork = data.total > 0;

                return (
                  <div key={emp.id} className="card" style={{
                    border: isPaid ? '1px solid rgba(59,130,246,0.35)' : hasWork ? '1px solid rgba(245,158,11,0.25)' : '1px solid var(--border)',
                    marginBottom: 0,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{emp.name}</div>
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--text-muted)' }}>
                            Total: <span style={{ color: 'var(--text-primary)' }}>{data.total} día{data.total !== 1 ? 's' : ''}</span>
                          </span>
                          {data.unpaid > 0 && (
                            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--text-muted)' }}>
                              Sin pagar: <span style={{ color: 'var(--amber)' }}>{data.unpaid}</span>
                            </span>
                          )}
                          {data.paid > 0 && (
                            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--text-muted)' }}>
                              Pagados: <span style={{ color: 'var(--blue)' }}>{data.paid}</span>
                            </span>
                          )}
                        </div>
                        {/* Day breakdown */}
                        {data.records.length > 0 && (
                          <div style={{ marginTop: 8, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {data.records.map(r => (
                              <span key={r.id} style={{
                                padding: '2px 8px',
                                borderRadius: 4,
                                fontSize: 11,
                                fontFamily: "'DM Mono', monospace",
                                background: r.status === 'paid' ? 'var(--blue-dim)' : r.status === 'confirmed' ? 'var(--green-dim)' : 'var(--yellow-dim)',
                                color: r.status === 'paid' ? 'var(--blue)' : r.status === 'confirmed' ? 'var(--green)' : 'var(--yellow)',
                                border: `1px solid ${r.status === 'paid' ? 'rgba(59,130,246,0.2)' : r.status === 'confirmed' ? 'rgba(34,197,94,0.2)' : 'rgba(234,179,8,0.2)'}`,
                              }}>
                                {format(parseISO(r.date), 'EEE dd', { locale: es }).toUpperCase()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {data.unpaid > 0 && (
                          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: 'var(--amber)', letterSpacing: 1, marginBottom: 8 }}>
                            ${(data.unpaid * dayValue).toLocaleString()}
                          </div>
                        )}
                        {isPaid && data.total > 0 ? (
                          <span className="badge badge-paid" style={{ fontSize: 12 }}>✓ Semana Pagada</span>
                        ) : data.unpaid > 0 ? (
                          <button className="btn btn-primary" onClick={() => handleMarkPaid(emp.id)}>
                            Marcar como Pagado
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Sin trabajo esta semana</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'history' && <PaymentHistory />}

      {/* Confirm Modal */}
      {confirmModal && (
        <div className="modal-overlay" onClick={() => setConfirmModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">CONFIRMAR PAGO</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: 16 }}>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>Empleado</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{confirmModal.employeeName}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div className="stat-card">
                  <div className="stat-label">Días a pagar</div>
                  <div className="stat-value">{confirmModal.days}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Total</div>
                  <div className="stat-value amber">${confirmModal.total.toLocaleString()}</div>
                </div>
              </div>
              <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 12, color: 'var(--text-muted)' }}>
                Se marcará la semana del <strong style={{ color: 'var(--text-primary)' }}>{confirmModal.weekDates[0]}</strong> al <strong style={{ color: 'var(--text-primary)' }}>{confirmModal.weekDates[6]}</strong> como pagada para este empleado.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirmModal(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={confirmPayment}>
                ✓ Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentHistory() {
  const { paymentHistory, getEmployeeById, employees } = useApp();
  const [filterEmp, setFilterEmp] = useState('');

  const filtered = [...paymentHistory]
    .filter(p => !filterEmp || p.employeeId === filterEmp)
    .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));

  const total = filtered.reduce((s, p) => s + p.totalAmount, 0);

  return (
    <div>
      <div className="filters-bar">
        <select className="form-select" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
          <option value="">Todos los empleados</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: 'var(--text-muted)' }}>
          {filtered.length} pagos · Total: <span style={{ color: 'var(--amber)' }}>${total.toLocaleString()}</span>
        </span>
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💰</div>
          <p>Sin historial de pagos aún.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha de pago</th>
                <th>Empleado</th>
                <th>Días</th>
                <th>Valor/día</th>
                <th>Total</th>
                <th>Semana</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>
                    {format(parseISO(p.paidAt), 'dd/MM/yyyy HH:mm')}
                  </td>
                  <td style={{ fontWeight: 600 }}>{getEmployeeById(p.employeeId)?.name || '—'}</td>
                  <td style={{ fontFamily: "'DM Mono', monospace" }}>{p.totalDays}</td>
                  <td style={{ fontFamily: "'DM Mono', monospace", color: 'var(--text-muted)' }}>${p.dayValue}</td>
                  <td style={{ fontFamily: "'DM Mono', monospace", color: 'var(--green)', fontWeight: 700 }}>
                    ${p.totalAmount.toLocaleString()}
                  </td>
                  <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: 'var(--text-muted)' }}>
                    {p.weekDates?.[0]} — {p.weekDates?.[6]}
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
