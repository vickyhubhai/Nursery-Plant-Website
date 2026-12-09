import os
from pathlib import Path
from urllib.parse import unquote, urlparse

import psycopg2
from psycopg2 import OperationalError


def load_backend_env():
    env_path = Path(__file__).resolve().parent / "backend" / ".env"
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def format_bytes(num_bytes):
    if num_bytes is None:
        return "0 B"
    value = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if value < 1024.0 or unit == "TB":
            return f"{int(value)} B" if unit == "B" else f"{value:.2f} {unit}"
        value /= 1024.0
    return f"{num_bytes} B"


def get_db_params():
    load_backend_env()
    database_url = os.environ.get("DATABASE_URL", "").strip()
    if database_url:
        parsed = urlparse(database_url)
        return {
            "host": parsed.hostname,
            "port": parsed.port or 5432,
            "dbname": parsed.path.lstrip("/") or "postgres",
            "user": unquote(parsed.username or ""),
            "password": unquote(parsed.password or ""),
            "sslmode": os.environ.get("DB_SSLMODE", "prefer"),
        }

    return {
        "host": os.environ.get("DB_HOST", ""),
        "port": int(os.environ.get("DB_PORT", "5432")),
        "dbname": os.environ.get("DB_NAME", ""),
        "user": os.environ.get("DB_USER", ""),
        "password": os.environ.get("DB_PASS", ""),
        "sslmode": os.environ.get("DB_SSLMODE", "prefer"),
    }


def check_postgres():
    params = get_db_params()
    if not params["host"] or not params["dbname"] or not params["user"]:
        print("Status: DISCONNECTED")
        print("Missing DB_HOST, DB_NAME, or DB_USER in environment or backend/.env")
        return False

    try:
        conn = psycopg2.connect(connect_timeout=5, **params)
        with conn.cursor() as cur:
            cur.execute("SELECT version(), current_database();")
            version, current_db = cur.fetchone()

            cur.execute(
                """
                SELECT
                    pg_database_size(current_database()),
                    pg_size_pretty(pg_database_size(current_database())),
                    pg_tablespace_size('pg_default'),
                    pg_size_pretty(pg_tablespace_size('pg_default'))
                """
            )
            db_bytes, db_pretty, ts_bytes, ts_pretty = cur.fetchone()

            cur.execute(
                """
                SELECT
                    datname,
                    pg_database_size(datname),
                    pg_size_pretty(pg_database_size(datname))
                FROM pg_database
                WHERE NOT datistemplate
                ORDER BY pg_database_size(datname) DESC;
                """
            )
            databases = cur.fetchall()

            cur.execute(
                """
                SELECT
                    s.relname,
                    (xpath(
                        '/row/cnt/text()',
                        query_to_xml(
                            format('SELECT count(*) AS cnt FROM %I.%I', s.schemaname, s.relname),
                            false,
                            true,
                            ''
                        )
                    ))[1]::text::int AS exact_rows,
                    pg_total_relation_size(s.relid),
                    pg_size_pretty(pg_total_relation_size(s.relid))
                FROM pg_stat_user_tables s
                WHERE s.schemaname = 'public'
                ORDER BY pg_total_relation_size(s.relid) DESC, s.relname ASC;
                """
            )
            tables = cur.fetchall()

        conn.close()

        total_server_db_bytes = sum(row[1] for row in databases)

        print("Status: CONNECTED")
        print(f"PostgreSQL Version: {version}")
        print(f"Current Database ({current_db}): {db_pretty} ({db_bytes:,} bytes)")
        print(f"Default Tablespace Used: {ts_pretty} ({ts_bytes:,} bytes)")
        print(
            f"All Non-Template Databases ({len(databases)}): "
            f"{format_bytes(total_server_db_bytes)} ({total_server_db_bytes:,} bytes)"
        )

        print("\nDatabases:")
        for name, size_bytes, size_pretty in databases:
            print(f"  - {name}: {size_pretty} ({size_bytes:,} bytes)")

        print(f"\nPublic Tables ({len(tables)}):")
        for relname, exact_rows, rel_bytes, rel_pretty in tables:
            print(f"  - {relname}: {rel_pretty} ({rel_bytes:,} bytes, {exact_rows} rows)")

        return True
    except OperationalError as e:
        print("Status: DISCONNECTED")
        print(f"PostgreSQL connection failed: {e}")
        return False


if __name__ == "__main__":
    check_postgres()
