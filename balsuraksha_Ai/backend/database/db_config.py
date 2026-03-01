import sqlite3
import os
import bcrypt
from datetime import datetime

DB_PATH = os.getenv('DB_PATH', '../database/balsuraksha.db')

def get_db_connection():
    """Get database connection"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def ensure_column(cursor, table, column, definition):
    """Safely add a column if it doesn't exist"""
    cursor.execute(f"PRAGMA table_info({table})")
    cols = [row[1] for row in cursor.fetchall()]
    if column not in cols:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")

def init_db(app=None):
    """Initialize database with structured schema and migrations"""
    db_dir = os.path.dirname(DB_PATH)
    if not os.path.exists(db_dir):
        os.makedirs(db_dir)
    
    conn = get_db_connection()
    cursor = conn.cursor()

    # --- Schema Creation ---
    tables = {
        'users': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            mobile TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('anganwadi_worker', 'parent', 'supervisor')),
            anganwadi_centre TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ''',
        'children': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            dob DATE NOT NULL,
            gender TEXT NOT NULL,
            birth_weight REAL,
            parent_name TEXT NOT NULL,
            parent_mobile TEXT NOT NULL,
            address TEXT NOT NULL,
            anganwadi_centre TEXT NOT NULL,
            phc_name TEXT,
            photo_url TEXT,
            status TEXT DEFAULT 'low_risk',
            registered_by INTEGER,
            birth_certificate_number TEXT,
            verification_status TEXT DEFAULT 'Pending',
            created_by_worker_id INTEGER,
            latitude REAL,
            longitude REAL,
            auto_location_captured INTEGER DEFAULT 0,
            location_captured_by_role TEXT,
            location_timestamp TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (registered_by) REFERENCES users (id)
        ''',
        'screenings': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            child_id INTEGER NOT NULL,
            height REAL,
            weight REAL,
            symptoms TEXT,
            nutrition_status TEXT,
            assessment_json TEXT,
            risk_level TEXT,
            image_url TEXT,
            worker_notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (child_id) REFERENCES children (id)
        ''',
        'vaccinations': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            child_id INTEGER NOT NULL,
            vaccine_name TEXT NOT NULL,
            due_date DATE NOT NULL,
            completion_date DATE,
            proof_url TEXT,
            status TEXT DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (child_id) REFERENCES children (id)
        ''',
        'growth_records': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            child_id INTEGER NOT NULL,
            height REAL NOT NULL,
            weight REAL NOT NULL,
            bmi REAL,
            recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (child_id) REFERENCES children (id)
        ''',
        'referrals': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            child_id INTEGER NOT NULL,
            phc_name TEXT,
            referral_date DATE,
            status TEXT DEFAULT 'pending',
            follow_up_notes TEXT,
            proof_url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (child_id) REFERENCES children (id)
        ''',
        'ai_chat_messages': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            role TEXT,
            message TEXT,
            response TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ''',
        'archived_reports': '''
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            parent_id INTEGER NOT NULL,
            child_name TEXT NOT NULL,
            child_dob DATE NOT NULL,
            graduation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            report_data_json TEXT NOT NULL,
            FOREIGN KEY (parent_id) REFERENCES users (id)
        '''
    }

    for table, schema in tables.items():
        cursor.execute(f"CREATE TABLE IF NOT EXISTS {table} ({schema})")

    # --- Migrations (For existing databases) ---
    ensure_column(cursor, 'users', 'anganwadi_centre', 'TEXT NOT NULL DEFAULT "Anganwadi Centre ,RamalLingeswara Nagar"')
    ensure_column(cursor, 'children', 'birth_certificate_number', 'TEXT')
    ensure_column(cursor, 'children', 'verification_status', "TEXT DEFAULT 'Pending'")
    ensure_column(cursor, 'children', 'created_by_worker_id', 'INTEGER')
    ensure_column(cursor, 'children', 'latitude', 'REAL')
    ensure_column(cursor, 'children', 'longitude', 'REAL')
    ensure_column(cursor, 'children', 'auto_location_captured', 'INTEGER DEFAULT 0')
    ensure_column(cursor, 'children', 'location_captured_by_role', 'TEXT')
    ensure_column(cursor, 'children', 'location_timestamp', 'TIMESTAMP')

    ensure_column(cursor, 'screenings', 'is_shared', 'INTEGER DEFAULT 0')
    
    # --- Indexes ---
    indices = {
        'idx_users_email': 'users(email)',
        'idx_children_mobile': 'children(parent_mobile)',
        'idx_children_latlng': 'children(latitude, longitude)'
    }
    for name, target in indices.items():
        cursor.execute(f"CREATE INDEX IF NOT EXISTS {name} ON {target}")

    try:
        cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_children_certificate ON children(birth_certificate_number) WHERE birth_certificate_number IS NOT NULL")
    except Exception: pass

    # --- Seeding ---
    demo_users = [
        ('Anganwadi Worker Demo', 'anganwadi@demo.com', '9876543210', 'Demo@123', 'anganwadi_worker', 'Anganwadi Centre ,RamalLingeswara Nagar'),
        ('Parent Demo', 'parent@demo.com', '9876543211', 'Demo@123', 'parent', 'Lakshmi Pathi Nagar Anganwadi'),
        ('Supervisor Demo', 'supervisor@demo.com', '9876543212', 'Demo@123', 'supervisor', 'Bejjam Dayamani Anganwadi Center')
    ]

    for full_name, email, mobile, password, role, centre in demo_users:
        cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
        if not cursor.fetchone():
            pw_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            cursor.execute('''
                INSERT INTO users (full_name, email, mobile, password_hash, role, anganwadi_centre)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (full_name, email, mobile, pw_hash, role, centre))

    conn.commit()
    conn.close()
    print(f"✅ Database initialized successfully at: {DB_PATH}")

def get_db():
    return get_db_connection()
