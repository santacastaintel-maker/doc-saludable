from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import sqlite3
import os
from datetime import datetime

app = Flask(__name__, static_folder='static', template_folder='templates')
CORS(app)

# En producción (Render) usa /tmp para la DB; en local usa la carpeta del proyecto
if os.environ.get('RENDER'):
    DB_PATH = '/tmp/cuidado_geriatrico.db'
else:
    DB_PATH = os.path.join(os.path.dirname(__file__), 'cuidado_geriatrico.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    c.execute('''CREATE TABLE IF NOT EXISTS cpap_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE,
        used INTEGER,
        hours REAL,
        created_at TEXT
    )''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS vitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT,
        time TEXT,
        systolic INTEGER,
        diastolic INTEGER,
        heart_rate INTEGER,
        glucose_pre REAL,
        glucose_post REAL,
        created_at TEXT
    )''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS medications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        dose TEXT,
        time_of_day TEXT,
        taken INTEGER DEFAULT 0,
        date TEXT,
        created_at TEXT
    )''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS nutrition (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT,
        protein_portions INTEGER DEFAULT 0,
        olive_oil_portions INTEGER DEFAULT 0,
        created_at TEXT
    )''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS achievements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE,
        activity TEXT,
        notes TEXT,
        created_at TEXT
    )''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS emergency_calls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT,
        time TEXT,
        reason TEXT,
        created_at TEXT
    )''')

    c.execute('''CREATE TABLE IF NOT EXISTS protein_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT,
        food_id TEXT,
        food_name TEXT,
        grams_protein REAL,
        portion_label TEXT,
        created_at TEXT
    )''')
    
    # Insertar medicamentos de ejemplo si no existen
    c.execute("SELECT COUNT(*) FROM medications")
    if c.fetchone()[0] == 0:
        meds = [
            ('Aspirina', '1 por la noche', 'Noche', 0, datetime.now().strftime('%Y-%m-%d')),
            ('Dapaglifozina', '1 a medio día', 'Mediodía', 0, datetime.now().strftime('%Y-%m-%d')),
            ('Clopidogrel', '1 por la mañana', 'Mañana', 0, datetime.now().strftime('%Y-%m-%d')),
            ('Atrovastatina', '4', 'Noche', 0, datetime.now().strftime('%Y-%m-%d')),
            ('Metformina', '1', 'Noche', 0, datetime.now().strftime('%Y-%m-%d')),
            ('Telmisartán', '1', 'Cada 24 hr', 0, datetime.now().strftime('%Y-%m-%d')),
        ]
        c.executemany('INSERT INTO medications (name, dose, time_of_day, taken, date) VALUES (?,?,?,?,?)', meds)
    
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return render_template('index.html')

# CPAP
@app.route('/api/cpap', methods=['GET', 'POST'])
def cpap():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if request.method == 'POST':
        data = request.get_json()
        c.execute('''INSERT OR REPLACE INTO cpap_records (date, used, hours, created_at)
                     VALUES (?, ?, ?, ?)''',
                  (today, 1 if data.get('used') else 0, data.get('hours', 0), datetime.now().isoformat()))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok'})
    
    c.execute('SELECT * FROM cpap_records WHERE date = ?', (today,))
    row = c.fetchone()
    conn.close()
    if row:
        return jsonify({'id': row[0], 'date': row[1], 'used': bool(row[2]), 'hours': row[3]})
    return jsonify({'used': False, 'hours': 0})

# Vitals
@app.route('/api/vitals', methods=['GET', 'POST'])
def vitals():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if request.method == 'POST':
        data = request.get_json()
        c.execute('''INSERT INTO vitals (date, time, systolic, diastolic, heart_rate, glucose_pre, glucose_post, created_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
                  (today, data.get('time', ''), data.get('systolic'), data.get('diastolic'),
                   data.get('heart_rate'), data.get('glucose_pre'), data.get('glucose_post'),
                   datetime.now().isoformat()))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok'})
    
    c.execute('SELECT * FROM vitals WHERE date = ? ORDER BY time DESC', (today,))
    rows = c.fetchall()
    conn.close()
    return jsonify([{'id': r[0], 'date': r[1], 'time': r[2], 'systolic': r[3], 'diastolic': r[4],
                     'heart_rate': r[5], 'glucose_pre': r[6], 'glucose_post': r[7]} for r in rows])

# Vitals Trends (Last 15 records chronologically)
@app.route('/api/vitals/trends', methods=['GET'])
def vitals_trends():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT date, time, systolic, diastolic, heart_rate, glucose_pre, glucose_post FROM vitals ORDER BY date DESC, time DESC LIMIT 15')
    rows = c.fetchall()
    conn.close()
    
    # Reverse so it starts from oldest to newest for chronological plotting
    trends = [{'date': r[0], 'time': r[1], 'systolic': r[2], 'diastolic': r[3],
               'heart_rate': r[4], 'glucose_pre': r[5], 'glucose_post': r[6]} for r in reversed(rows)]
    return jsonify(trends)

# Medications
@app.route('/api/medications', methods=['GET', 'POST'])
def medications():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if request.method == 'POST':
        data = request.get_json()
        c.execute('UPDATE medications SET taken = ? WHERE id = ?', (1 if data.get('taken') else 0, data.get('id')))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok'})
    
    c.execute('SELECT * FROM medications WHERE date = ? ORDER BY time_of_day', (today,))
    rows = c.fetchall()
    
    if not rows:
        # Si no hay medicamentos para hoy, los clonamos
        c.execute('SELECT DISTINCT name, dose, time_of_day FROM medications')
        base_meds = c.fetchall()
        if not base_meds:
            base_meds = [
                ('Aspirina', '1 por la noche', 'Noche'),
                ('Dapaglifozina', '1 a medio día', 'Mediodía'),
                ('Clopidogrel', '1 por la mañana', 'Mañana'),
                ('Atrovastatina', '4', 'Noche'),
                ('Metformina', '1', 'Noche'),
                ('Telmisartán', '1', 'Cada 24 hr'),
            ]
        meds_to_insert = [(m[0], m[1], m[2], 0, today, datetime.now().isoformat()) for m in base_meds]
        c.executemany('INSERT INTO medications (name, dose, time_of_day, taken, date, created_at) VALUES (?,?,?,?,?,?)', meds_to_insert)
        conn.commit()
        c.execute('SELECT * FROM medications WHERE date = ? ORDER BY time_of_day', (today,))
        rows = c.fetchall()
        
    conn.close()
    return jsonify([{'id': r[0], 'name': r[1], 'dose': r[2], 'time_of_day': r[3], 'taken': bool(r[4])} for r in rows])

# Nutrition
@app.route('/api/nutrition', methods=['GET', 'POST'])
def nutrition():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if request.method == 'POST':
        data = request.get_json()
        c.execute('''INSERT OR REPLACE INTO nutrition (date, protein_portions, olive_oil_portions, created_at)
                     VALUES (?, ?, ?, ?)''',
                  (today, data.get('protein_portions', 0), data.get('olive_oil_portions', 0), datetime.now().isoformat()))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok'})
    
    c.execute('SELECT * FROM nutrition WHERE date = ?', (today,))
    row = c.fetchone()
    conn.close()
    if row:
        return jsonify({'protein_portions': row[2], 'olive_oil_portions': row[3]})
    return jsonify({'protein_portions': 0, 'olive_oil_portions': 0})

# Achievements
@app.route('/api/achievements', methods=['GET', 'POST'])
def achievements():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    
    if request.method == 'POST':
        data = request.get_json()
        c.execute('''INSERT OR REPLACE INTO achievements (date, activity, notes, created_at)
                     VALUES (?, ?, ?, ?)''',
                  (today, data.get('activity', ''), data.get('notes', ''), datetime.now().isoformat()))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok'})
    
    c.execute('SELECT * FROM achievements WHERE date = ?', (today,))
    row = c.fetchone()
    conn.close()
    if row:
        return jsonify({'activity': row[2], 'notes': row[3]})
    return jsonify({'activity': '', 'notes': ''})

# Emergency
@app.route('/api/emergency', methods=['POST'])
def emergency():
    data = request.get_json()
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    now = datetime.now()
    c.execute('''INSERT INTO emergency_calls (date, time, reason, created_at)
                 VALUES (?, ?, ?, ?)''',
              (now.strftime('%Y-%m-%d'), now.strftime('%H:%M'), data.get('reason', ''), now.isoformat()))
    conn.commit()
    conn.close()
    return jsonify({'status': 'ok', 'message': 'Alerta registrada. Contacte a emergencias.'})

# Protein Entries
@app.route('/api/protein-entries', methods=['GET', 'POST', 'DELETE'])
def protein_entries():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')

    if request.method == 'POST':
        data = request.get_json()
        c.execute('''INSERT INTO protein_entries (date, food_id, food_name, grams_protein, portion_label, created_at)
                     VALUES (?, ?, ?, ?, ?, ?)''',
                  (today, data.get('food_id', 'manual'), data.get('food_name', 'Manual'),
                   data.get('grams_protein', 0), data.get('portion_label', ''),
                   datetime.now().isoformat()))
        conn.commit()
        entry_id = c.lastrowid
        conn.close()
        return jsonify({'status': 'ok', 'id': entry_id})

    if request.method == 'DELETE':
        data = request.get_json()
        c.execute('DELETE FROM protein_entries WHERE id = ?', (data.get('id'),))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok'})

    # GET: today's entries + running total
    c.execute('SELECT * FROM protein_entries WHERE date = ? ORDER BY created_at ASC', (today,))
    rows = c.fetchall()
    conn.close()
    entries = [{'id': r[0], 'food_id': r[2], 'food_name': r[3],
                'grams_protein': r[4], 'portion_label': r[5]} for r in rows]
    total = round(sum(e['grams_protein'] for e in entries), 1)
    return jsonify({'entries': entries, 'total_grams': total})

# History: all dates with records
@app.route('/api/dates', methods=['GET'])
def all_dates():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    dates = set()
    for table, col in [('cpap_records','date'),('vitals','date'),('medications','date'),
                        ('nutrition','date'),('achievements','date'),('protein_entries','date')]:
        c.execute(f'SELECT DISTINCT {col} FROM {table}')
        for row in c.fetchall():
            if row[0]: dates.add(row[0])
    conn.close()
    return jsonify(sorted(dates, reverse=True))

# History: full day snapshot
@app.route('/api/history', methods=['GET'])
def history():
    date = request.args.get('date', datetime.now().strftime('%Y-%m-%d'))
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    # CPAP
    c.execute('SELECT used, hours FROM cpap_records WHERE date = ?', (date,))
    cpap_row = c.fetchone()
    cpap = {'used': bool(cpap_row[0]), 'hours': cpap_row[1]} if cpap_row else None

    # Vitals
    c.execute('SELECT time, systolic, diastolic, heart_rate, glucose_pre, glucose_post FROM vitals WHERE date = ? ORDER BY time', (date,))
    vitals = [{'time': r[0], 'systolic': r[1], 'diastolic': r[2],
               'heart_rate': r[3], 'glucose_pre': r[4], 'glucose_post': r[5]} for r in c.fetchall()]

    # Medications
    c.execute('SELECT name, dose, time_of_day, taken FROM medications WHERE date = ?', (date,))
    medications = [{'name': r[0], 'dose': r[1], 'time_of_day': r[2], 'taken': bool(r[3])} for r in c.fetchall()]

    # Nutrition
    c.execute('SELECT protein_portions, olive_oil_portions FROM nutrition WHERE date = ?', (date,))
    nutr_row = c.fetchone()
    nutrition = {'protein_portions': nutr_row[0], 'olive_oil_portions': nutr_row[1]} if nutr_row else None

    # Achievement
    c.execute('SELECT activity, notes FROM achievements WHERE date = ?', (date,))
    ach_row = c.fetchone()
    achievement = {'activity': ach_row[0], 'notes': ach_row[1]} if ach_row else None

    # Protein entries
    c.execute('SELECT food_name, grams_protein, portion_label FROM protein_entries WHERE date = ? ORDER BY created_at', (date,))
    protein_entries = [{'food_name': r[0], 'grams_protein': r[1], 'portion_label': r[2]} for r in c.fetchall()]
    protein_total = round(sum(e['grams_protein'] for e in protein_entries), 1)

    conn.close()
    return jsonify({
        'date': date,
        'cpap': cpap,
        'vitals': vitals,
        'medications': medications,
        'nutrition': nutrition,
        'achievement': achievement,
        'protein_entries': protein_entries,
        'protein_total': protein_total,
    })

# Inicializar DB al arrancar (necesario para gunicorn en producción)
init_db()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
