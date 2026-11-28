"""productos.valorizar_inventario

Permite marcar productos (servicios, preparaciones, stock "de relleno") que no
deben sumar al inventario del Balance general aunque tengan stock. Todos los
productos existentes siguen valorizándose (``true``) hasta que se marquen.

Revision ID: 0025
Revises: 0024
Create Date: 2026-11-28
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "0025"
down_revision: Union[str, None] = "0024"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("productos") as batch:
        batch.add_column(
            sa.Column(
                "valorizar_inventario",
                sa.Boolean(),
                nullable=False,
                server_default=sa.true(),
            )
        )


def downgrade() -> None:
    with op.batch_alter_table("productos") as batch:
        batch.drop_column("valorizar_inventario")
