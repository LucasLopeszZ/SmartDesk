import sqlite3
import pytest
from migrate_to_neon import snapshot, transfer


def test_snapshot_preserves_source(tmp_path):
    source = tmp_path / 'source.db'
    with sqlite3.connect(source) as conn:
        conn.execute('CREATE TABLE sample (id INTEGER PRIMARY KEY)')
        conn.execute('INSERT INTO sample VALUES (1)')
    before = source.read_bytes()
    backup = snapshot(source, tmp_path / 'backups')
    assert source.read_bytes() == before
    with sqlite3.connect(backup) as conn:
        assert conn.execute('SELECT count(*) FROM sample').fetchone()[0] == 1


def test_target_must_be_postgres_with_tls():
    with pytest.raises(ValueError):
        transfer({}, 'sqlite:///:memory:')
    with pytest.raises(ValueError):
        transfer({}, 'postgresql://user:password@localhost/db')
