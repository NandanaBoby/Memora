from sqlalchemy import Column, DateTime, Integer, String, Text
from app.database import Base


class Email(Base):
    __tablename__ = "emails"

    id = Column(Integer, primary_key=True, index=True)
    gmail_id = Column(String, unique=True, index=True, nullable=False)
    subject = Column(String)
    sender = Column(String)
    date = Column(String)
    snippet = Column(Text)
    body = Column(Text)
    source_type = Column(String, nullable=False, server_default="email")
    source_link = Column(String, nullable=True)
    date_ts = Column(DateTime, nullable=True)