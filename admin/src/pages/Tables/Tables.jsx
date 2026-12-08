import React, { useState, useRef } from 'react'
import { API_URL } from '../../config'
import './Tables.css'

// Minimal inline QR generator using the Google Charts API (no npm package needed)
const QR_SIZE = 200

const TableQR = ({ tableNumber, siteUrl }) => {
  const orderUrl = `${siteUrl}/order?table=${encodeURIComponent(tableNumber)}`
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${QR_SIZE}x${QR_SIZE}&data=${encodeURIComponent(orderUrl)}`

  const printQR = () => {
    const w = window.open('', '_blank', 'width=400,height=500')
    if (!w) return
    w.document.write(`<html><head><title>Table ${tableNumber} QR</title>
      <style>
        body{font-family:Arial,sans-serif;text-align:center;padding:30px;color:#222}
        h2{margin:0 0 8px}p{color:#666;font-size:13px;margin:0 0 20px}
        img{border:2px solid #333;border-radius:8px}
        .url{margin-top:16px;font-size:11px;color:#999;word-break:break-all}
        @media print{body{padding:10px}}
      </style></head><body>
      <h2>Table ${tableNumber}</h2>
      <p>Scan to order from your table</p>
      <img src="${qrUrl}" width="${QR_SIZE}" height="${QR_SIZE}" />
      <p class="url">${orderUrl}</p>
    </body></html>`)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 600)
  }

  return (
    <div className="table-qr-card">
      <div className="table-qr-header">
        <span className="table-num">Table {tableNumber}</span>
        <button className="qr-print-btn" onClick={printQR}>🖨 Print</button>
      </div>
      <img src={qrUrl} alt={`QR for table ${tableNumber}`} width={QR_SIZE} height={QR_SIZE} />
      <p className="qr-url">{orderUrl}</p>
    </div>
  )
}

const Tables = () => {
  const [siteUrl, setSiteUrl] = useState('http://10.230.12.157:5173')
  const [count, setCount] = useState(10)
  const [prefix, setPrefix] = useState('')
  const [generated, setGenerated] = useState(false)

  const tableNumbers = Array.from({ length: count }, (_, i) =>
    prefix ? `${prefix}${i + 1}` : String(i + 1)
  )

  const printAll = () => {
    const w = window.open('', '_blank', 'width=900,height=700')
    if (!w) return
    const cards = tableNumbers.map(t => {
      const url = `${siteUrl}/order?table=${encodeURIComponent(t)}`
      const qr = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(url)}`
      return `<div class="card">
        <h3>Table ${t}</h3>
        <img src="${qr}" width="160" height="160"/>
        <p>${url}</p>
      </div>`
    }).join('')
    w.document.write(`<html><head><title>All Table QR Codes</title>
      <style>
        body{font-family:Arial,sans-serif;padding:20px}
        .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
        .card{text-align:center;border:1px solid #ccc;padding:16px;border-radius:8px}
        .card h3{margin:0 0 8px;font-size:16px} .card p{font-size:9px;color:#999;word-break:break-all;margin-top:8px}
        @media print{body{padding:5px}.card{break-inside:avoid}}
      </style></head><body>
      <h2>Table QR Codes — ${siteUrl}</h2>
      <div class="grid">${cards}</div>
    </body></html>`)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 1000)
  }

  return (
    <div className="tables-page add">
      <h3>Table QR Codes</h3>
      <p className="tables-desc">
        Generate QR codes for each table. Customers scan the code → the app opens with their table number pre-filled → they order directly from their seat.
      </p>

      <div className="tables-config">
        <label>Customer site URL
          <input
            value={siteUrl}
            onChange={e => setSiteUrl(e.target.value)}
            placeholder="https://yourcafe.com"
          />
        </label>
        <label>Number of tables
          <input
            type="number"
            min="1"
            max="100"
            value={count}
            onChange={e => setCount(Math.min(100, Math.max(1, Number(e.target.value))))}
          />
        </label>
        <label>Table prefix (optional)
          <input
            value={prefix}
            onChange={e => setPrefix(e.target.value)}
            placeholder="e.g. T → T1, T2…"
            maxLength={5}
          />
        </label>
        <button className="gen-btn" onClick={() => setGenerated(true)}>Generate QR Codes</button>
        {generated && (
          <button className="gen-btn secondary" onClick={printAll}>🖨 Print All</button>
        )}
      </div>

      {generated && (
        <div className="qr-grid">
          {tableNumbers.map(t => (
            <TableQR key={t} tableNumber={t} siteUrl={siteUrl} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Tables
