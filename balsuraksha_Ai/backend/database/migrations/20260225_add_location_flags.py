#!/usr/bin/env python3
import sqlite3
import os
from database import db_config

DB_PATH = os.getenv('DB_PATH', db_config.DB_PATH)
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

cursor.execute("PRAGMA table_info(children)")
cols = [r[1] for r in cursor.fetchall()]

if 'auto_location_captured' not in cols:
    print('Adding auto_location_captured column...')
    cursor.execute("ALTER TABLE children ADD COLUMN auto_location_captured INTEGER DEFAULT 0")
else:
    print('auto_location_captured already exists')

if 'location_captured_by_role' not in cols:
    print('Adding location_captured_by_role column...')
    cursor.execute("ALTER TABLE children ADD COLUMN location_captured_by_role TEXT")
else:
    print('location_captured_by_role already exists')

if 'location_timestamp' not in cols:
    print('Adding location_timestamp column...')
    cursor.execute("ALTER TABLE children ADD COLUMN location_timestamp TIMESTAMP")
else:
    print('location_timestamp already exists')

conn.commit()
conn.close()
print('Location flags migration complete')
