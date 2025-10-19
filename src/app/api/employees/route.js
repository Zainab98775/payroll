// src/app/api/employees/route.js
import { NextResponse } from 'next/server';

const employees = [
  {
    id: 1,
    name: "John Anderson",
    department: "Engineering",
    salary: 5500,
    deductions: 1100,
    netPay: 4400,
    status: "Processed",
    bankAccount: "PK12HBKU1234567890123",
    tax: 200,
    pf: 300,
    eobi: 100,
    email: "john.anderson@example.com",
  },
  {
    id: 2,
    name: "Sarah Mitchell",
    department: "Marketing",
    salary: 4200,
    deductions: 840,
    netPay: 3360,
    status: "Pending",
    bankAccount: "PK12HBKU2234567890123",
    tax: 150,
    pf: 250,
    eobi: 90,
    email: "sarah.mitchell@example.com",
  },
  {
    id: 3,
    name: "Mike Johnson",
    department: "Sales",
    salary: 4800,
    deductions: 960,
    netPay: 3840,
    status: "Processed",
    bankAccount: "PK12HBKU3234567890123",
    tax: 180,
    pf: 280,
    eobi: 100,
    email: "mike.johnson@example.com",
  },
  {
    id: 4,
    name: "Emma Davis",
    department: "HR",
    salary: 3900,
    deductions: 780,
    netPay: 3120,
    status: "Approved",
    bankAccount: "PK12HBKU4234567890123",
    tax: 140,
    pf: 220,
    eobi: 80,
    email: "emma.davis@example.com",
  }
];

export async function GET() {
  return NextResponse.json({ data: employees });
}
