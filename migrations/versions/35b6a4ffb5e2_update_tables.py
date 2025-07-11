"""Update tables

Revision ID: 35b6a4ffb5e2
Revises: a8391f832160
Create Date: 2025-07-04 18:26:11.123425

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '35b6a4ffb5e2'
down_revision: Union[str, None] = 'a8391f832160'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
