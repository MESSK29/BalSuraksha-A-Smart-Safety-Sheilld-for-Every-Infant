#!/usr/bin/env python3
import sqlite3
import os
from database import db_config

DB_PATH = os.getenv('DB_PATH', db_config.DB_PATH)

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Check existing columns
cursor.execute("PRAGMA table_info(children)")
cols = [r[1] for r in cursor.fetchall()]

if 'birth_certificate_number' not in cols:
    print('Adding birth_certificate_number column...')
    cursor.execute("ALTER TABLE children ADD COLUMN birth_certificate_number TEXT")
else:
    print('birth_certificate_number already exists')

if 'verification_status' not in cols:
    print('Adding verification_status column...')
    cursor.execute("ALTER TABLE children ADD COLUMN verification_status TEXT DEFAULT 'Pending'")
else:
    print('verification_status already exists')

if 'created_by_worker_id' not in cols:
    print('Adding created_by_worker_id column...')
    cursor.execute("ALTER TABLE children ADD COLUMN created_by_worker_id INTEGER")
else:
    print('created_by_worker_id already exists')

# Create unique index for certificate where not null to avoid collisions with NULLs
try:
    print('Creating unique index on birth_certificate_number (where not null)')
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_children_certificate ON children(birth_certificate_number) WHERE birth_certificate_number IS NOT NULL")
except Exception as e:
    print('Failed to create unique index:', e)

conn.commit()
conn.close()
print('Migration complete')
