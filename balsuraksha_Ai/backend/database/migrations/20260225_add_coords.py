#!/usr/bin/env python3
import sqlite3
import os
from database import db_config

DB_PATH = os.getenv('DB_PATH', db_config.DB_PATH)
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

cursor.execute("PRAGMA table_info(children)")
cols = [r[1] for r in cursor.fetchall()]

if 'latitude' not in cols:
    print('Adding latitude column...')
    cursor.execute("ALTER TABLE children ADD COLUMN latitude REAL")
else:
    print('latitude already exists')

if 'longitude' not in cols:
    print('Adding longitude column...')
    cursor.execute("ALTER TABLE children ADD COLUMN longitude REAL")
else:
    print('longitude already exists')

# Index for quick spatial queries
try:
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_children_latlng ON children(latitude, longitude)')
    print('Created index idx_children_latlng')
except Exception as e:
    print('Failed to create index:', e)

conn.commit()
conn.close()
print('Coordinates migration complete')
