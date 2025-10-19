// src/app/page.js
"use client";

import { useEffect, useState } from "react";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";

export default function Page() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    setLoading(true);
    try {
      const res = await fetch("/api/employees");
      const json = await res.json();
      setEmployees(json.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Export report: create excel and summary pdf
  function handleExportReport() {
    // Build worksheet data
    const wsData = [
      [
        "Employee Name",
        "Department",
        "Salary",
        "Deductions",
        "Net Pay",
        "Status",
        "Bank Account",
      ],
    ];
    employees.forEach((e) => {
      wsData.push([
        e.name,
        e.department,
        e.salary,
        e.deductions,
        e.netPay,
        e.status,
        e.bankAccount,
      ]);
    });

    // Excel
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Payroll Summary");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      "payroll-report.xlsx"
    );

    // Simple PDF summary
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFontSize(18);
    doc.text("Payroll Summary Report", 40, 60);
    doc.setFontSize(11);

    const rows = employees.map((e) => [
      e.name,
      e.department,
      `$${e.salary}`,
      `$${e.deductions}`,
      `$${e.netPay}`,
      e.status,
    ]);
    let y = 100;
    doc.setFontSize(10);
    doc.text(
      "Name — Department — Salary — Deductions — Net Pay — Status",
      40,
      y
    );
    y += 16;
    rows.forEach((r) => {
      if (y > 750) {
        doc.addPage();
        y = 40;
      }
      doc.text(r.join("  |  "), 40, y);
      y += 14;
    });

    doc.save("payroll-summary.pdf");
  }

  // Generate payslips and create a PDF for each employee and download
  async function handleGeneratePayslips() {
    for (const e of employees) {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      doc.setFontSize(16);
      doc.text("Payslip", 40, 60);
      doc.setFontSize(12);
      doc.text(`Employee: ${e.name}`, 40, 100);
      doc.text(`Department: ${e.department}`, 40, 120);
      doc.text(`Email: ${e.email || "—"}`, 40, 140);
      doc.text(`Bank Account: ${e.bankAccount}`, 40, 160);

      doc.setFontSize(13);
      doc.text("Salary Breakdown:", 40, 200);
      doc.setFontSize(11);
      doc.text(`Basic Salary: $${e.salary}`, 60, 220);
      doc.text(`Income Tax: $${e.tax || 0}`, 60, 240);
      doc.text(`PF: $${e.pf || 0}`, 60, 260);
      doc.text(`EOBI: $${e.eobi || 0}`, 60, 280);
      doc.text(
        `Other Deductions: $${
          e.deductions - ((e.tax || 0) + (e.pf || 0) + (e.eobi || 0)) || 0
        }`,
        60,
        300
      );
      doc.setFontSize(12);
      doc.text(`Net Pay: $${e.netPay}`, 40, 340);

      doc.save(`payslip-${e.name.replace(/\s+/g, "_")}.pdf`);
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  // Download bank payroll file (CSV)
  function handleDownloadPayrollFile() {
    const header = ["account_number", "amount", "currency", "reference"];
    const rows = employees.map((e) => [
      `="${e.bankAccount}"`,
      e.netPay,
      "PKR",
      `Salary_${new Date().toISOString().slice(0, 10)}`,
    ]);
    const csvContent = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "bank_payroll_file.csv");
  }

  return (
    <div>
      <div className="container">
        <section className="stats">
          <div className="card">
            <div>
              <div style={{ fontSize: 12, color: "#777" }}>Total Payroll</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                $
                {employees
                  .reduce((s, e) => s + (e.salary || 0), 0)
                  .toLocaleString()}
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background:
                  "linear-gradient(90deg,var(--brand1),var(--brand2))",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              $
            </div>
          </div>

          <div className="card">
            <div>
              <div style={{ fontSize: 12, color: "#777" }}>
                Active Employees
              </div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {employees.length}
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "#eef2ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              👥
            </div>
          </div>

          <div className="card">
            <div>
              <div style={{ fontSize: 12, color: "#777" }}>
                Pending Approvals
              </div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {
                  employees.filter((e) => e.status.toLowerCase() === "pending")
                    .length
                }
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "#fff0f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              🗂
            </div>
          </div>

          <div className="card">
            <div>
              <div style={{ fontSize: 12, color: "#777" }}>Processing</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {employees.length
                  ? Math.round(
                      (employees.filter(
                        (e) => e.status.toLowerCase() === "processed"
                      ).length /
                        employees.length) *
                        100
                    )
                  : 0}
                %
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background:
                  "linear-gradient(90deg,var(--brand1),var(--brand2))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              📈
            </div>
          </div>
        </section>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 18,
          }}
        >
          <div className="tabs">
            <div
              className={`tab ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </div>
            <div
              className={`tab ${activeTab === "processing" ? "active" : ""}`}
              onClick={() => setActiveTab("processing")}
            >
              Processing
            </div>
            <div
              className={`tab ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              History
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Deductions</th>
                <th>Net Pay</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ padding: 20 }}>
                    Loading...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 20 }}>
                    No records
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <strong>{emp.name}</strong>
                    </td>
                    <td>{emp.department}</td>
                    <td>${emp.salary.toLocaleString()}</td>
                    <td style={{ color: "#ff6b6b" }}>
                      ${emp.deductions.toLocaleString()}
                    </td>
                    <td style={{ color: "#19c37d" }}>
                      ${emp.netPay.toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`status ${
                          emp.status.toLowerCase() === "processed"
                            ? "processed"
                            : emp.status.toLowerCase() === "pending"
                            ? "pending"
                            : "approved"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td style={{ textAlign: "center" }}>›</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            display: "flex",
            gap: 12,
            marginTop: "20px",
            marginBottom: "10px",
          }}
        >
          <button className="btn primary" onClick={handleExportReport}>
            Export Report
          </button>
          <button className="btn green" onClick={handleGeneratePayslips}>
            Generate Payslips
          </button>
          <button className="btn blue" onClick={handleDownloadPayrollFile}>
            Download Payroll File
          </button>
        </div>
      </div>
    </div>
  );
}
