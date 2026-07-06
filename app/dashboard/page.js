'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [counts, setCounts] = useState({ oc: 0, facturas: 0, sinOc: 0 })
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return router.push('/login')
      setUser(session.user)

      Promise.all([
        supabase.from('ordenes_compra').select('id', { count: 'exact', head: true }).eq('created_by', session.user.id),
        supabase.from('facturas').select('id', { count: 'exact', head: true }).eq('created_by', session.user.id),
        supabase.from('facturas').select('id', { count: 'exact', head: true }).eq('created_by', session.user.id).is('oc_id', null),
      ]).then(([oc, fact, sinOc]) => {
        setCounts({ oc: oc.count || 0, facturas: fact.count || 0, sinOc: sinOc.count || 0 })
        setLoading(false)
      })
    })
  }, [router])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <div className="container" style={{ textAlign: 'center', paddingTop: 40 }}>Cargando...</div>

  return (
    <>
      <nav>
        <span className="brand">OC - Facturas</span>
        <span className="user-email">{user?.email}</span>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </nav>
      <div className="container">
        <div className="header"><h1>Panel principal</h1></div>
        <div className="dashboard-grid">
          <div className="dashboard-card" onClick={() => router.push('/ordenes-compra')}>
            <div className="count">{counts.oc}</div>
            <h3>Órdenes de Compra</h3>
            <p>Gestionar OCs</p>
          </div>
          <div className="dashboard-card" onClick={() => router.push('/facturas')}>
            <div className="count">{counts.facturas}</div>
            <h3>Facturas</h3>
            <p>Gestionar facturas</p>
          </div>
          <div className="dashboard-card" onClick={() => router.push('/reportes/facturas-sin-oc')}>
            <div className="count">{counts.sinOc}</div>
            <h3>Facturas sin OC</h3>
            <p>Ver reporte</p>
          </div>
        </div>
      </div>
    </>
  )
}
