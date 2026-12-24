from datetime import date
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from sqlalchemy import or_

from database import Base, engine, get_db
from models import Employee
import os
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Magnus Clone API")

frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- SCHEMAS ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class EmployeeBase(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    mobile: str
    dob: Optional[date] = None
    gender: str = "Male"
    address: Optional[str] = ""
    country: Optional[str] = ""
    city: Optional[str] = ""
    skills: List[str] = []

class EmployeeOut(EmployeeBase):
    id: int

    class Config:
        from_attributes = True

class PaginatedEmployees(BaseModel):
    items: List[EmployeeOut]
    total: int
    page: int
    page_size: int
    total_pages: int

# ---------- AUTH ----------
DEMO_USER = {"email": "training@jalaacademy.com", "password": "jobprogram"}

@app.post("/api/auth/login")
def login(payload: LoginRequest):
    if payload.email == DEMO_USER["email"] and payload.password == DEMO_USER["password"]:
        return {"email": payload.email, "token": "demo-session-token"}
    raise HTTPException(status_code=401, detail="Invalid email or password")

# ---------- EMPLOYEE CRUD ----------
@app.get("/api/employees", response_model=PaginatedEmployees)
def list_employees(
    name: Optional[str] = Query(None),
    mobile: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Employee)

    if name:
        pattern = f"%{name.strip()}%"
        query = query.filter(
            or_(Employee.first_name.ilike(pattern), Employee.last_name.ilike(pattern))
        )
    if mobile:
        query = query.filter(Employee.mobile.ilike(f"%{mobile.strip()}%"))

    total = query.count()
    items = (
        query.order_by(Employee.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    total_pages = max(1, (total + page_size - 1) // page_size)

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }

@app.post("/api/employees", response_model=EmployeeOut, status_code=201)
def create_employee(payload: EmployeeBase, db: Session = Depends(get_db)):
    exists = db.query(Employee).filter(Employee.email == payload.email).first()
    if exists:
        raise HTTPException(status_code=400, detail="Employee with this email already exists")
    emp = Employee(**payload.model_dump())
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp

@app.put("/api/employees/{emp_id}", response_model=EmployeeOut)
def update_employee(emp_id: int, payload: EmployeeBase, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    for k, v in payload.model_dump().items():
        setattr(emp, k, v)
    db.commit()
    db.refresh(emp)
    return emp

@app.delete("/api/employees/{emp_id}", status_code=204)
def delete_employee(emp_id: int, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    db.delete(emp)
    db.commit()
    return None