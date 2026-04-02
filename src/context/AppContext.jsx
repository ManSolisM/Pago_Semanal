import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const STORAGE_KEYS = {
  EMPLOYEES: 'pagos_employees',
  LANDS: 'pagos_lands',
  WORK_RECORDS: 'pagos_work_records',
  PAYMENT_HISTORY: 'pagos_payment_history',
  DAY_VALUE: 'pagos_day_value',
};

const load = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving:', e);
  }
};

export const AppProvider = ({ children }) => {
  const [employees, setEmployees] = useState(() => load(STORAGE_KEYS.EMPLOYEES, []));
  const [lands, setLands] = useState(() => load(STORAGE_KEYS.LANDS, []));
  const [workRecords, setWorkRecords] = useState(() => load(STORAGE_KEYS.WORK_RECORDS, []));
  const [paymentHistory, setPaymentHistory] = useState(() => load(STORAGE_KEYS.PAYMENT_HISTORY, []));
  const [dayValue, setDayValueState] = useState(() => load(STORAGE_KEYS.DAY_VALUE, 400));

  useEffect(() => { save(STORAGE_KEYS.EMPLOYEES, employees); }, [employees]);
  useEffect(() => { save(STORAGE_KEYS.LANDS, lands); }, [lands]);
  useEffect(() => { save(STORAGE_KEYS.WORK_RECORDS, workRecords); }, [workRecords]);
  useEffect(() => { save(STORAGE_KEYS.PAYMENT_HISTORY, paymentHistory); }, [paymentHistory]);
  useEffect(() => { save(STORAGE_KEYS.DAY_VALUE, dayValue); }, [dayValue]);

  // EMPLOYEES
  const addEmployee = (name) => {
    const emp = { id: Date.now().toString(), name, active: true, createdAt: new Date().toISOString() };
    setEmployees(prev => [...prev, emp]);
    return emp;
  };
  const updateEmployee = (id, updates) => setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  const deleteEmployee = (id) => setEmployees(prev => prev.filter(e => e.id !== id));

  // LANDS
  const addLand = (name) => {
    const land = { id: Date.now().toString(), name, active: true, createdAt: new Date().toISOString() };
    setLands(prev => [...prev, land]);
    return land;
  };
  const updateLand = (id, updates) => setLands(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  const deleteLand = (id) => setLands(prev => prev.filter(l => l.id !== id));

  // WORK RECORDS
  const addWorkRecord = (record) => {
    const wr = {
      id: Date.now().toString(),
      ...record,
      status: 'pending', // pending | confirmed | paid
      createdAt: new Date().toISOString(),
    };
    setWorkRecords(prev => [...prev, wr]);
    return wr;
  };
  const confirmWorkRecord = (id) => setWorkRecords(prev => prev.map(r => r.id === id ? { ...r, status: 'confirmed' } : r));
  const deleteWorkRecord = (id) => setWorkRecords(prev => prev.filter(r => r.id !== id));

  // PAYMENTS
  const markWeekPaid = (employeeId, weekDates) => {
    const recordIds = workRecords
      .filter(r => r.employeeId === employeeId && weekDates.includes(r.date) && r.status !== 'paid')
      .map(r => r.id);

    setWorkRecords(prev => prev.map(r =>
      recordIds.includes(r.id) ? { ...r, status: 'paid' } : r
    ));

    const totalDays = recordIds.length;
    const totalAmount = totalDays * dayValue;

    const payment = {
      id: Date.now().toString(),
      employeeId,
      recordIds,
      totalDays,
      totalAmount,
      dayValue,
      paidAt: new Date().toISOString(),
      weekDates,
    };
    setPaymentHistory(prev => [...prev, payment]);
    return payment;
  };

  const setDayValue = (val) => setDayValueState(Number(val));

  // HELPERS
  const getEmployeeById = (id) => employees.find(e => e.id === id);
  const getLandById = (id) => lands.find(l => l.id === id);
  const getRecordsForEmployee = (employeeId) => workRecords.filter(r => r.employeeId === employeeId);
  const getUnpaidDaysForEmployee = (employeeId) => workRecords.filter(r => r.employeeId === employeeId && r.status !== 'paid');
  const getPendingTotalForEmployee = (employeeId) => getUnpaidDaysForEmployee(employeeId).length * dayValue;

  return (
    <AppContext.Provider value={{
      employees, lands, workRecords, paymentHistory, dayValue,
      addEmployee, updateEmployee, deleteEmployee,
      addLand, updateLand, deleteLand,
      addWorkRecord, confirmWorkRecord, deleteWorkRecord,
      markWeekPaid, setDayValue,
      getEmployeeById, getLandById, getRecordsForEmployee,
      getUnpaidDaysForEmployee, getPendingTotalForEmployee,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
