from sqlalchemy import inspect, text

ROLES = (("Cliente", "clientes"), ("Administrador", "administradores"), ("Empleado", "empleados"))


def migrar_desde_usuarios(engine):
    """Pasa las cuentas de la tabla antigua `usuarios` a clientes, administradores y empleados.

    Se ejecuta una sola vez: al terminar, `usuarios` se renombra a `usuarios_respaldo`
    (no se borra nada). Las tablas por rol quedan solo con su propio id.
    """
    tablas = set(inspect(engine).get_table_names())
    if "usuarios" not in tablas:
        return False
    postgres = engine.dialect.name == "postgresql"

    with engine.begin() as con:
        for rol, tabla in ROLES:
            columnas = {c["name"] for c in inspect(con).get_columns(tabla)}
            if "password_hash" not in columnas:
                con.execute(text(f"ALTER TABLE {tabla} ADD COLUMN password_hash VARCHAR(255)"))
            con.execute(text(
                f"UPDATE {tabla} SET password_hash = "
                f"(SELECT u.password_hash FROM usuarios u WHERE u.correo = {tabla}.correo) "
                f"WHERE password_hash IS NULL"))
            if "usuario_id" in columnas:
                con.execute(text(f"ALTER TABLE {tabla} DROP COLUMN usuario_id"))
            con.execute(text(
                f"INSERT INTO {tabla} (nombre, apellido, correo, password_hash, estado) "
                f"SELECT u.nombre, u.apellido, u.correo, u.password_hash, u.estado FROM usuarios u "
                f"WHERE u.rol = :rol AND NOT EXISTS (SELECT 1 FROM {tabla} x WHERE x.correo = u.correo) "
                f"ORDER BY u.id"), {"rol": rol})
            if postgres:
                con.execute(text(f"ALTER TABLE {tabla} ALTER COLUMN password_hash SET NOT NULL"))

        if "pedidos" in tablas:
            columnas = {c["name"] for c in inspect(con).get_columns("pedidos")}
            if "usuario_id" in columnas and "cliente_id" not in columnas:
                con.execute(text("ALTER TABLE pedidos ADD COLUMN cliente_id INTEGER"))
                con.execute(text(
                    "UPDATE pedidos SET cliente_id = (SELECT c.id FROM clientes c "
                    "JOIN usuarios u ON u.correo = c.correo WHERE u.id = pedidos.usuario_id)"))
                con.execute(text("ALTER TABLE pedidos DROP COLUMN usuario_id"))
                if postgres:
                    con.execute(text(
                        "ALTER TABLE pedidos ADD CONSTRAINT pedidos_cliente_id_fkey "
                        "FOREIGN KEY (cliente_id) REFERENCES clientes (id)"))

        if "usuarios_respaldo" not in tablas:
            con.execute(text("ALTER TABLE usuarios RENAME TO usuarios_respaldo"))
    return True
