'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Facturas() {
  const [user, setUser] = useState(null)
  const [items, setItems] = useState([])
  const [ocs, setOcs] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('')
  const router = useRouter()

  const [form, setForm] = useState({
    numero_factura: '', proveedor: '', descripcion: '', monto: '', fecha_emision: '', oc_id: '',
  })

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return router.push('/login')
      setUser(session.user)
      loadData(session.user.id)
    })
  }, [router])

  async function loadData(userId) {
    const [facturasRes, ocsRes] = await Promise.all([
      supabase.from('facturas').select('*').eq('created_by', userId).order('created_at', { ascending: false }),
      supabase.from('ordenes_compra').select('id, numero_oc, proveedor').eq('created_by', userId).order('numero_oc'),
    ])
    if (facturasRes.data) setItems(facturasRes.data)
    if (ocsRes.data) setOcs(ocsRes.data)
  }

  function openNew() {
    setEditing(null)
    setForm({ numero_factura: '', proveedor: '', descripcion: '', monto: '', fecha_emision: '', oc_id: '' })
    setShowModal(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      numero_factura: item.numero_factura,
      proveedor: item.proveedor,
      descripcion: item.descripcion || '',
      monto: item.monto ? String(item.monto) : '',
      fecha_emision: item.fecha_emision || '',
      oc_id: item.oc_id ? String(item.oc_id) : '',
    })
    setShowModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    const payload = {
      ...form,
      monto: form.monto ? parseFloat(form.monto) : null,
      oc_id: form.oc_id ? parseInt(form.oc_id) : null,
      created_by: user.id,
    }

    if (editing) {
      await supabase.from('facturas').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('facturas').insert(payload)
    }

    setShowModal(false)
    loadData(user.id)
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar esta factura?')) return
    await supabase.from('facturas').delete().eq('id', id)
    loadData(user.id)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const filtered = items.filter(i =>
    i.numero_factura.toLowerCase().includes(filter.toLowerCase()) ||
    i.proveedor.toLowerCase().includes(filter.toLowerCase())
  )

  function getOcLabel(ocId) {
    const oc = ocs.find(o => o.id === ocId)
    return oc ? oc.numero_oc : ''
  }

  return (
    <>
      <nav>
        <span className="brand">OC - Facturas</span>
        <span className="user-email">{user?.email}</span>
        <a href="/dashboard">Panel</a>
        <a href="/ordenes-compra">OCs</a>
        <a href="/reportes/facturas-sin-oc">Reporte</a>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </nav>
      <div className="container">
        <div className="header">
          <h1>Facturas</h1>
          <button className="btn btn-primary" onClick={openNew}>+ Nueva Factura</button>
        </div>

        <div className="filter-bar">
          <input placeholder="Buscar por número o proveedor..." value={filter} onChange={e => setFilter(e.target.value)} />
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>N° Factura</th>
                <th>Proveedor</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Fecha</th>
                <th>OC Asociada</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="empty-state">No hay facturas</td></tr>
              )}
              {filtered.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.numero_factura}</strong></td>
                  <td>{item.proveedor}</td>
                  <td>{item.descripcion}</td>
                  <td>{item.monto?.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}</td>
                  <td>{item.fecha_emision}</td>
                  <td>{getOcLabel(item.oc_id)}</td>
                  <td>
                    <button className="btn btn-edit btn-sm" onClick={() => openEdit(item)}>Editar</button>
                    <button className="btn btn-delete btn-sm" style={{ marginLeft: 4 }} onClick={() => handleDelete(item.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editing ? 'Editar Factura' : 'Nueva Factura'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>N° de Factura *</label>
                <input value={form.numero_factura} onChange={e => setForm({ ...form, numero_factura: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Proveedor *</label>
                <input value={form.proveedor} onChange={e => setForm({ ...form, proveedor: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <input value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Monto</label>
                <input type="number" step="0.01" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Fecha de emisión</label>
                <input type="date" value={form.fecha_emision} onChange={e => setForm({ ...form, fecha_emision: e.target.value })} />
              </div>
              <div className="form-group">
                <label>OC Asociada (opcional)</label>
                <select value={form.oc_id} onChange={e => setForm({ ...form, oc_id: e.target.value })}>
                  <option value="">Sin OC</option>
                  {ocs.map(oc => (
                    <option key={oc.id} value={oc.id}>{oc.numero_oc} - {oc.proveedor}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
