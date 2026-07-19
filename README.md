# 🫀 Mi Cuidado Diario - Aplicación de Cuidado Geriátrico

Aplicación web accesible para el seguimiento diario de pacientes geriátricos post-infarto con apnea del sueño y diabetes tipo 2.

## 📋 Stack Tecnológico

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| **Frontend** | HTML5 + CSS3 + Vanilla JS | Sin dependencias, carga ultrarrápida, ideal para adultos mayores |
| **Backend** | Python Flask + SQLite | Ligero, sin configuración compleja de base de datos |
| **Despliegue** | PWA (Progressive Web App) | Funciona en cualquier dispositivo sin instalar desde tiendas de apps |

## 🚀 Inicio Rápido

### Requisitos
- Python 3.8 o superior

### Instalación

```bash
# 1. Clonar o copiar el proyecto
cd cuidado-geriatrico

# 2. Crear entorno virtual (recomendado)
python -m venv venv

# En Windows:
venv\Scripts\activate

# 3. Instalar dependencias
pip install -r requirements.txt

# 4. Iniciar el servidor
python server.py

# 5. Abrir en navegador
# http://localhost:5000
```

## 🎯 Módulos Incluidos

| # | Módulo | Descripción |
|---|--------|-------------|
| 1 | **Monitor de CPAP** | Registra uso de máscara CPAP y horas. Marca éxito al superar 4h |
| 2 | **Signos Vitales** | Presión arterial, FC, glucosa pre/postprandial. Alertas visuales si PA >120/70 o glucosa >180 |
| 3 | **Medicamentos** | Tarjetas de recordatorio para antiagregantes, estatinas, insulina. Marcar con un toque |
| 4 | **Nutrición** | Medidor visual de proteínas (0/3) y aceite de oliva (0/2) |
| 5 | **Propósito y Logros** | Botones de actividades (lectura, caminata, juegos...) + notas libres |
| 6 | **Alerta S.O.S** | Síntomas críticos + botones de llamada a urgencias y familiar |

## ♿ Diseño Accesible

- **Letras grandes**: Base 20px, títulos 1.6-2.2rem
- **Alto contraste**: Texto oscuro sobre fondo claro, bordes definidos
- **Botones grandes**: Mínimo 56-64px de altura, zonas táctiles amplias
- **Sin menús ocultos**: Todo visible en una sola pantalla con scroll
- **Sin gestos complejos**: Solo toques simples
- **Retroalimentación visual**: Estados de éxito y alerta con colores claros
- **Botón S.O.S flotante**: Siempre visible, con animación de pulso

## 🗂️ Estructura del Proyecto

```
cuidado-geriatrico/
├── server.py              # Backend Flask + API REST
├── requirements.txt       # Dependencias Python
├── cuidado_geriatrico.db  # Base de datos SQLite (auto-creada)
├── templates/
│   └── index.html         # Frontend principal (PWA)
└── static/
    ├── styles.css         # Estilos accesibles
    ├── app.js             # Lógica del frontend
    └── manifest.json      # Configuración PWA
```

## 📡 API REST

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/cpap` | GET/POST | Registro de uso de CPAP |
| `/api/vitals` | GET/POST | Signos vitales y glucosa |
| `/api/medications` | GET/POST | Lista y toma de medicamentos |
| `/api/nutrition` | GET/POST | Seguimiento de nutrición |
| `/api/achievements` | GET/POST | Propósito y logros del día |
| `/api/emergency` | POST | Registrar alerta médica |

## ⚠️ Notas de Seguridad

- Esta es una aplicación de desarrollo/demo. En producción:
  - Usar HTTPS obligatoriamente
  - Agregar autenticación de usuario
  - Configurar respaldo de la base de datos
  - Reemplazar el número de teléfono del familiar en el HTML
  - Considerar integración con servicios de emergencia reales

## 📝 Personalización

### Cambiar el número del familiar
Edita en `templates/index.html`:
```html
<a href="tel:+1234567890" class="btn-family">📞 LLAMAR FAMILIAR</a>
```

### Cambiar medicamentos predeterminados
Edita en `server.py` la sección `# Insertar medicamentos de ejemplo`.

### Ajustar umbrales de alerta
Edita en `static/app.js` la función `checkVitalsAlert()`:
```javascript
if (systolic > 120 || diastolic > 70) { ... }
if (glucosePost > 180) { ... }
```
