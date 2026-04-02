# 💰 PAGOS ADMIN

Sistema de administración de fechas de pago para empleados.

## 🚀 Despliegue en GitHub Pages

### 1. Sube el proyecto a GitHub
```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/TU_USUARIO/Pago_Semanal.git
git push -u origin main
```

### 2. Edita `package.json`
Cambia `TU_USUARIO` por tu usuario de GitHub:
```json
"homepage": "https://TU_USUARIO.github.io/Pago_Semanal"
```

### 3. Despliega
```bash
npm run deploy
```

### 4. Activa GitHub Pages
En tu repo: Settings → Pages → Branch: gh-pages → Save

---

## 🛠️ Desarrollo local
```bash
npm install
npm start
```

## Módulos
- Dashboard con métricas generales
- Registro de trabajo por empleado/terreno
- Control de pagos semanal
- Calendario con código de colores
- Reportes con exportación PDF/Excel
- Gestión de empleados y terrenos

## Colores en el calendario
- Amarillo: pendiente confirmación
- Verde: trabajo confirmado  
- Azul: semana pagada

Los datos se guardan en localStorage del navegador.
