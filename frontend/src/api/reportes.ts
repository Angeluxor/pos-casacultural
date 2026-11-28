import { apiDescargar, apiFetch } from './client'

export type TipoReporte =
  | 'ventas'
  | 'top-productos'
  | 'cartera'
  | 'caja'
  | 'inventario'
  | 'nomina'

export type FormaPagoMonto = {
  forma_pago: string
  monto: number
}

export type VentaPorDia = {
  fecha: string
  facturas: number
  anuladas: number
  total: number
  total_anulado: number
}

export type FilaVenta = {
  id: number
  fecha: string
  cliente: string | null
  vendedor: string
  estado: string
  total: number
  saldo: number
}

export type ReporteVentas = {
  desde: string | null
  hasta: string | null
  generado: string
  facturas: number
  facturas_anuladas: number
  total_vendido: number
  total_anulado: number
  neto: number
  por_dia: VentaPorDia[]
  por_forma_pago: FormaPagoMonto[]
  detalle: FilaVenta[]
}

export type FilaTopProducto = {
  codigo: string
  nombre: string
  cantidad: number
  total: number
  precio_promedio: number
}

export type ReporteTopProductos = {
  desde: string | null
  hasta: string | null
  generado: string
  renglones: number
  cantidad_total: number
  total_vendido: number
  items: FilaTopProducto[]
}

export type FilaCartera = {
  cliente_id: number
  nombre: string
  documento: string | null
  facturas: number
  total: number
  pagado: number
  saldo: number
}

export type ReporteCartera = {
  generado: string
  clientes_con_saldo: number
  total_cartera: number
  items: FilaCartera[]
}

export type FilaCierreCaja = {
  id: number
  fecha_apertura: string
  fecha_cierre: string | null
  usuario_apertura: string | null
  usuario_cierre: string | null
  saldo_inicial_efectivo: number
  saldo_inicial_banco: number
  entradas_efectivo: number
  entradas_banco: number
  salidas_efectivo: number
  salidas_banco: number
  esperado_efectivo: number
  esperado_banco: number
  saldo_final_efectivo: number | null
  saldo_final_banco: number | null
  diferencia_efectivo: number | null
  diferencia_banco: number | null
}

export type ReporteCaja = {
  desde: string | null
  hasta: string | null
  generado: string
  turnos: number
  saldo_inicial_efectivo_total: number
  saldo_inicial_banco_total: number
  entradas_efectivo_total: number
  entradas_banco_total: number
  salidas_efectivo_total: number
  salidas_banco_total: number
  esperado_efectivo_total: number
  esperado_banco_total: number
  saldo_final_efectivo_total: number
  saldo_final_banco_total: number
  diferencia_efectivo_total: number
  diferencia_banco_total: number
  por_forma_pago: FormaPagoMonto[]
  items: FilaCierreCaja[]
}

export type FilaInventario = {
  id: number
  codigo: string
  nombre: string
  precio: number
  stock: number
  valor: number
  /** false si el producto está marcado como "no contar en el inventario". */
  cuenta_en_inventario: boolean
}

export type ReporteInventario = {
  generado: string
  productos: number
  unidades_totales: number
  valor_inventario: number
  items: FilaInventario[]
}

export type FilaDescuentoNomina = {
  id: number
  fecha: string
  usuario_id: number | null
  usuario_nombre: string
  cliente_id: number | null
  cliente_nombre: string
  monto: number
  saldo_pendiente: number
  facturas_afectadas: number
  registrado_por: string
  nota: string | null
}

export type FacturaAfectadaNomina = {
  factura_id: number
  fecha: string
  total: number
  abono: number
  saldo_actual: number
}

export type FilaHistorialNomina = FilaDescuentoNomina & {
  facturas: FacturaAfectadaNomina[]
}

export type ReporteNomina = {
  desde: string | null
  hasta: string | null
  generado: string
  descuentos: number
  monto_total: number
  facturas_afectadas_total: number
  items: FilaDescuentoNomina[]
}

function qs(desde?: string, hasta?: string, extra?: Record<string, string>): string {
  const q = new URLSearchParams({ ...(extra ?? {}) })
  if (desde) q.set('desde', desde)
  if (hasta) q.set('hasta', hasta)
  const s = q.toString()
  return s ? `?${s}` : ''
}

export function consultarVentas(desde?: string, hasta?: string): Promise<ReporteVentas> {
  return apiFetch<ReporteVentas>(`/api/reportes/ventas${qs(desde, hasta)}`)
}

export function consultarTopProductos(desde?: string, hasta?: string): Promise<ReporteTopProductos> {
  return apiFetch<ReporteTopProductos>(`/api/reportes/top-productos${qs(desde, hasta)}`)
}

export function consultarCartera(): Promise<ReporteCartera> {
  return apiFetch<ReporteCartera>('/api/reportes/cartera')
}

export function consultarCaja(desde?: string, hasta?: string): Promise<ReporteCaja> {
  return apiFetch<ReporteCaja>(`/api/reportes/caja${qs(desde, hasta)}`)
}

export function consultarInventario(): Promise<ReporteInventario> {
  return apiFetch<ReporteInventario>('/api/reportes/inventario')
}

export function consultarNomina(
  desde?: string,
  hasta?: string,
  usuarioId?: number,
): Promise<ReporteNomina> {
  const extra = usuarioId != null ? { usuario_id: String(usuarioId) } : undefined
  return apiFetch<ReporteNomina>(`/api/reportes/nomina${qs(desde, hasta, extra)}`)
}

export async function descargarReporte(
  tipo: TipoReporte,
  formato: 'excel' | 'pdf',
  desde?: string,
  hasta?: string,
): Promise<void> {
  const q = new URLSearchParams()
  q.set('formato', formato)
  if (desde) q.set('desde', desde)
  if (hasta) q.set('hasta', hasta)
  const ext = formato === 'excel' ? 'xlsx' : 'pdf'
  const marca = `${desde ?? 'todo'}_${hasta ?? 'hoy'}`
  await apiDescargar(`/api/reportes/${tipo}/exportar?${q.toString()}`, `${tipo}_${marca}.${ext}`)
}