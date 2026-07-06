-- Esquema para OC - Facturas
-- Ejecutar en Supabase SQL Editor

CREATE TABLE IF NOT EXISTS ordenes_compra (
  id SERIAL PRIMARY KEY,
  numero_oc TEXT UNIQUE NOT NULL,
  proveedor TEXT NOT NULL,
  descripcion TEXT,
  monto DECIMAL(12,2),
  fecha_emision DATE DEFAULT CURRENT_DATE,
  estado TEXT DEFAULT 'pendiente',
  created_by UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS facturas (
  id SERIAL PRIMARY KEY,
  numero_factura TEXT UNIQUE NOT NULL,
  proveedor TEXT NOT NULL,
  descripcion TEXT,
  monto DECIMAL(12,2),
  fecha_emision DATE DEFAULT CURRENT_DATE,
  oc_id INTEGER REFERENCES ordenes_compra(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_oc_created_by ON ordenes_compra(created_by);
CREATE INDEX IF NOT EXISTS idx_facturas_created_by ON facturas(created_by);
CREATE INDEX IF NOT EXISTS idx_facturas_oc_id ON facturas(oc_id);

-- Políticas de seguridad (RLS)
ALTER TABLE ordenes_compra ENABLE ROW LEVEL SECURITY;
ALTER TABLE facturas ENABLE ROW LEVEL SECURITY;

-- Política: cada usuario solo ve sus propios registros
CREATE POLICY "Usuarios ven sus propias OCs"
  ON ordenes_compra FOR ALL
  USING (auth.uid() = created_by);

CREATE POLICY "Usuarios ven sus propias facturas"
  ON facturas FOR ALL
  USING (auth.uid() = created_by);
