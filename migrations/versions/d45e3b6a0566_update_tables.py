"""Update tables

Revision ID: d45e3b6a0566
Revises: e3db1e7190d8
Create Date: 2025-07-02 18:21:25.536251

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd45e3b6a0566'
down_revision: Union[str, None] = 'e3db1e7190d8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
