from alembic import op
import sqlalchemy as sa

revision = "12881b70da5e"
down_revision = "c791ca79f4ea"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE emails
            ADD COLUMN IF NOT EXISTS source_type VARCHAR,
            ADD COLUMN IF NOT EXISTS source_link VARCHAR,
            ADD COLUMN IF NOT EXISTS date_ts TIMESTAMPTZ;
        """
    )
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS ix_emails_date_ts ON emails (date_ts);
        """
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_emails_date_ts;")
    op.execute(
        """
        ALTER TABLE emails
            DROP COLUMN IF EXISTS date_ts,
            DROP COLUMN IF EXISTS source_link,
            DROP COLUMN IF EXISTS source_type;
        """
    )