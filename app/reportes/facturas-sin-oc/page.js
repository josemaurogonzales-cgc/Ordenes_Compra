'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import * as XLSX from 'xlsx'

export default function FacturasSinOC() {
  const [user, setUser] = useState(null)
  const [items, setItems] = useState([])
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return router.push('/login')
      setUser(session.user)
      loadItems(session.user.id)
    })
  }, [router])

  async function loadItems(userId) {
    const { data } = await supabase
      .from('facturas')
      .select('*')
      .eq('created_by', userId)
      .is('oc_id', null)
      .order('created_at', { ascending: false })
    if (data) setItems(data)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  function exportPDF() {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Facturas sin OC', 14, 20)

    const rows = items.map((item, i) => [
      i + 1,
      item.numero_factura,
      item.proveedor,
      item.descripcion || '-',
      item.monto ? `S/ ${item.monto.toFixed(2)}` : '-',
      item.fecha_emision || '-',
    ])

    doc.autoTable({
      startY: 28,
      head: [['#', 'Factura', 'Proveedor', 'Descripción', 'Monto', 'Fecha']],
      body: rows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [26, 35, 126] },
    })

    doc.save('facturas-sin-oc.pdf')
  }

  function exportExcel() {
    const data = items.map(item => ({
      'N° Factura': item.numero_factura,
      Proveedor: item.proveedor,
      Descripción: item.descripcion || '',
      Monto: item.monto || '',
      'Fecha Emisión': item.fecha_emision || '',
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Facturas sin OC')
    XLSX.writeFile(wb, 'facturas-sin-oc.xlsx')
  }

  return (
    <>
      <nav>
        <span className="brand">OC - Facturas</span>
        <span className="user-email">{user?.email}</span>
        <a href="/dashboard">Panel</a>
        <a href="/ordenes-compra">OCs</a>
        <a href="/facturas">Facturas</a>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </nav>
      <div className="container">
        <div className="header">
          <h1>Facturas sin OC</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={exportPDF}>PDF</button>
            <button className="btn btn-success" onClick={exportExcel}>Excel</button>
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>N° Factura</th>
                <th>Proveedor</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr><td colSpan={6} className="empty-state">No hay facturas sin OC asociada</td></tr>
              )}
              {items.map((item, i) => (
                <tr key={item.id}>
                  <td>{i + 1}</td>
                  <td><strong>{item.numero_factura}</strong></td>
                  <td>{item.proveedor}</td>
                  <td>{item.descripcion}</td>
                  <td>{item.monto?.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}</td>
                  <td>{item.fecha_emision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
