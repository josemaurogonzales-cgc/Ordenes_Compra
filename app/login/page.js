'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const authFn = isRegister ? supabase.auth.signUp : supabase.auth.signInWithPassword
    const { error: err } = await authFn({ email, password })

    if (err) {
      setError(err.message)
      setLoading(false)
      return
    }

    if (isRegister) {
      setError('Registro exitoso. Revisa tu correo para confirmar la cuenta.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>OC - Facturas</h1>
        <p>{isRegister ? 'Crear una cuenta nueva' : 'Inicia sesión para continuar'}</p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Correo electrónico</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width: '100%', padding: '10px', fontSize: '15px' }}>
              {loading ? 'Procesando...' : isRegister ? 'Registrarse' : 'Iniciar sesión'}
            </button>
          </div>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px' }}>
          {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
          <button onClick={() => { setIsRegister(!isRegister); setError('') }}
            style={{ background: 'none', border: 'none', color: '#1a237e', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>
            {isRegister ? 'Inicia sesión' : 'Regístrate'}
          </button>
        </p>
      </div>
    </div>
  )
}
