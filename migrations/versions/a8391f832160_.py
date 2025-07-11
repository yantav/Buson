"""empty message

Revision ID: a8391f832160
Revises: d45e3b6a0566
Create Date: 2025-07-02 20:59:36.136232

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a8391f832160'
down_revision: Union[str, None] = 'd45e3b6a0566'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
