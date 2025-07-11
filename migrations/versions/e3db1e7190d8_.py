"""empty message

Revision ID: e3db1e7190d8
Revises: 4d9f8622d67b
Create Date: 2025-07-02 21:08:39.992408

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e3db1e7190d8'
down_revision: Union[str, None] = '4d9f8622d67b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
