import './globals.css'

export const metadata = {
  title: 'OC - Facturas',
  description: 'Gestión de Órdenes de Compra y Facturas',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
