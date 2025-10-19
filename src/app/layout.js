// src/app/layout.js
import './globals.css';

export const metadata = {
  title: 'Payroll Management',
  description: 'Payroll dashboard'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="left">
            <div className="logo">$</div>
            <div>
              <h1>Payroll Management</h1>
              <p>Manage employee payments and compensation</p>
            </div>
          </div>
          <div style={{display:'flex',gap:90,alignItems:'center'}}>
            <button className="btn ghost"  >Export Report</button>
            <div style={{width:80,height:36,borderRadius:18,background:'#fff7',display:'flex',alignItems:'center',justifyContent:'center'}}>Claude</div>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
