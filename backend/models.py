from sqlalchemy import Column, Integer, String, Date, ARRAY
from database import Base

class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    mobile = Column(String(15), index=True, nullable=False)
    dob = Column(Date, nullable=True)
    gender = Column(String(20), nullable=False, default="Male")
    address = Column(String(500), nullable=True)
    country = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    skills = Column(ARRAY(String), default=[])