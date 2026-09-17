"""Transferencia unica SQLite -> PostgreSQL vazio, preservando IDs e hashes."""
import argparse
import os
import sqlite3
from datetime import datetime
from getpass import getpass
from pathlib import Path
from sqlalchemy import create_engine, inspect, select, func, text
from sqlalchemy.engine import make_url
from app.extensions import db
from app import models  # registra metadados sem iniciar servidor


def snapshot(source, directory):
    directory.mkdir(parents=True, exist_ok=True)
    backup = directory / ("smartdesk-" + datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".db")
    with sqlite3.connect(source.as_uri() + "?mode=ro", uri=True) as src:
        with sqlite3.connect(backup) as dst:
            src.backup(dst)
            if dst.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise ValueError("Banco local falhou na verificacao de integridade.")
            if dst.execute("PRAGMA foreign_key_check").fetchall():
                raise ValueError("Banco local tem referencias invalidas.")
    return backup


def read_rows(backup):
    engine = create_engine("sqlite:///" + backup.as_posix())
    rows = {}
    try:
        with engine.connect() as conn:
            available = set(inspect(conn).get_table_names())
            for table in db.metadata.sorted_tables:
                if table.name not in available:
                    if table.name == "eventos_offline":
                        rows[table.name] = []
                        continue
                    raise ValueError("Tabela local ausente: " + table.name)
                rows[table.name] = [dict(row) for row in conn.execute(select(table)).mappings()]
        if not any(u["papel"] == "tecnico" for u in rows["usuarios"]):
            raise ValueError("Banco local sem tecnico; crie a conta antes da transferencia.")
        for table in db.metadata.sorted_tables:
            for row in rows[table.name]:
                for col in table.columns:
                    value = row[col.name]
                    if value is None and not col.nullable:
                        raise ValueError("Campo obrigatorio vazio em " + table.name)
                    length = getattr(col.type, "length", None)
                    if length and value is not None and len(value) > length:
                        raise ValueError("Campo excede limite em " + table.name)
        return rows
    finally:
        engine.dispose()


def transfer(rows, url):
    parsed = make_url(url)
    if parsed.get_backend_name() not in ("postgres", "postgresql"):
        raise ValueError("O destino deve ser PostgreSQL.")
    if parsed.query.get("sslmode") not in ("require", "verify-ca", "verify-full"):
        raise ValueError("Use a URL Neon com sslmode=require ou verify-full.")
    engine = create_engine(parsed.set(drivername="postgresql+psycopg"), connect_args={"connect_timeout": 15})
    try:
        with engine.begin() as conn:
            conn.execute(text("SET LOCAL lock_timeout = '10s'"))
            db.metadata.create_all(conn)
            tables = list(db.metadata.sorted_tables)
            # Bloqueia gravacoes concorrentes ate a transacao terminar.
            for table in tables:
                conn.execute(text('LOCK TABLE "' + table.name + '" IN ACCESS EXCLUSIVE MODE'))
            for table in tables:
                if conn.scalar(select(func.count()).select_from(table)):
                    raise ValueError("Destino contem dados. Transferencia cancelada sem sobrescrever.")
            for table in tables:
                batch = rows[table.name]
                for start in range(0, len(batch), 500):
                    conn.execute(table.insert(), batch[start:start + 500])
                if conn.scalar(select(func.count()).select_from(table)) != len(batch):
                    raise ValueError("Contagem divergente; transacao cancelada.")
                # Compara os valores, incluindo hashes e relacionamentos, sem exibi-los.
                actual = [dict(r) for r in conn.execute(select(table)).mappings()]
                key = lambda r: tuple(r[c.name] for c in table.primary_key)
                if sorted(actual, key=key) != sorted(batch, key=key):
                    raise ValueError("Conteudo divergente; transacao cancelada.")
                if "id" in table.c and table.c.id.primary_key:
                    conn.execute(text("SELECT setval(pg_get_serial_sequence(:tbl, 'id'), COALESCE((SELECT MAX(id) FROM " + table.name + "), 1), EXISTS(SELECT 1 FROM " + table.name + "))"), {"tbl": table.name})
    finally:
        engine.dispose()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Transferir para o Neon vazio")
    args = parser.parse_args()
    source = Path(__file__).resolve().parent / "instance" / "smartdesk.db"
    if not source.is_file():
        raise SystemExit("Banco local nao encontrado.")
    backup = snapshot(source, source.parent / "backups")
    rows = read_rows(backup)
    print("Backup local criado; integridade e estrutura verificadas.")
    for name, batch in rows.items():
        print(name + ": " + str(len(batch)) + " registros")
    if not args.apply:
        print("Simulacao concluida. Nenhum dado enviado. Use --apply para transferir.")
        return
    url = os.environ.get("SMARTDESK_MIGRATION_DATABASE_URL") or getpass("Cole a URL do Neon (oculta): ")
    try:
        transfer(rows, url.strip())
    except Exception as exc:
        # Erros de SQL podem incluir dados e credenciais: nao exibir traceback.
        raise SystemExit("Transferencia nao concluida (" + type(exc).__name__ + "). Nenhum registro existente foi sobrescrito.") from None
    print("Transferencia concluida e conferida. Use as contas locais no site.")


if __name__ == "__main__":
    main()
