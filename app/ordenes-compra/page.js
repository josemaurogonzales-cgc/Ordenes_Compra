'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function OrdenesCompra() {
  const [user, setUser] = useState(null)
  const [items, setItems] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('')
  const router = useRouter()

  const [form, setForm] = useState({
    numero_oc: '', proveedor: '', descripcion: '', monto: '', fecha_emision: '', estado: 'pendiente',
  })

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return router.push('/login')
      setUser(session.user)
      loadItems(session.user.id)
    })
  }, [router])

  async function loadItems(userId) {
    const { data } = await supabase
      .from('ordenes_compra')
      .select('*')
      .eq('created_by', userId)
      .order('created_at', { ascending: false })
    if (data) setItems(data)
  }

  function openNew() {
    setEditing(null)
    setForm({ numero_oc: '', proveedor: '', descripcion: '', monto: '', fecha_emision: '', estado: 'pendiente' })
    setShowModal(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      numero_oc: item.numero_oc,
      proveedor: item.proveedor,
      descripcion: item.descripcion || '',
      monto: item.monto ? String(item.monto) : '',
      fecha_emision: item.fecha_emision || '',
      estado: item.estado,
    })
    setShowModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    const payload = {
      ...form,
      monto: form.monto ? parseFloat(form.monto) : null,
      created_by: user.id,
    }

    if (editing) {
      await supabase.from('ordenes_compra').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('ordenes_compra').insert(payload)
    }

    setShowModal(false)
    loadItems(user.id)
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar esta orden de compra?')) return
    await supabase.from('ordenes_compra').delete().eq('id', id)
    loadItems(user.id)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const filtered = items.filter(i =>
    i.numero_oc.toLowerCase().includes(filter.toLowerCase()) ||
    i.proveedor.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <>
      <nav>
        <span className="brand">OC - Facturas</span>
        <span className="user-email">{user?.email}</span>
        <a href="/dashboard">Panel</a>
        <a href="/facturas">Facturas</a>
        <a href="/reportes/facturas-sin-oc">Reporte</a>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </nav>
      <div className="container">
        <div className="header">
          <h1>Órdenes de Compra</h1>
          <button className="btn btn-primary" onClick={openNew}>+ Nueva OC</button>
        </div>

        <div className="filter-bar">
          <input placeholder="Buscar por número o proveedor..." value={filter} onChange={e => setFilter(e.target.value)} />
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>N° OC</th>
                <th>Proveedor</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="empty-state">No hay órdenes de compra</td></tr>
              )}
              {filtered.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.numero_oc}</strong></td>
                  <td>{item.proveedor}</td>
                  <td>{item.descripcion}</td>
                  <td>{item.monto?.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}</td>
                  <td>{item.fecha_emision}</td>
                  <td>{item.estado}</td>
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
            <h3>{editing ? 'Editar OC' : 'Nueva OC'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>N° de OC *</label>
                <input value={form.numero_oc} onChange={e => setForm({ ...form, numero_oc: e.target.value })} required />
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
                <label>Estado</label>
                <select value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })}>
                  <option value="pendiente">Pendiente</option>
                  <option value="aprobada">Aprobada</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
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
