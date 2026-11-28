import { apiFetch, apiJson } from './client'
import type { Pagina } from './types'

export type Producto = {
  id: number
  codigo: string
  nombre: string
  precio: number
  stock: number
  misma_unidad_compra_venta: boolean
  /** Si es false, no suma al inventario del Balance. */
  valorizar_inventario: boolean
}

export type ProductoCreate = {
  codigo: string
  nombre: string
  precio: number
  stock_inicial: number
  misma_unidad_compra_venta?: boolean
  valorizar_inventario?: boolean
}

export type ProductoUpdate = {
  nombre?: string
  precio?: number
  misma_unidad_compra_venta?: boolean
  valorizar_inventario?: boolean
}

export type TipoMovimientoInventario =
  | 'Entrada por Compra'
  | 'Salida por Venta'
  | 'Devolución'
  | 'Ajuste'

export type MotivoAjuste = 'Derrama o pérdida' | 'Mal conteo' | 'Otro'

export const MOTIVOS_AJUSTE: MotivoAjuste[] = ['Derrama o pérdida', 'Mal conteo', 'Otro']

export type MovimientoStock = {
  tipo_movimiento: TipoMovimientoInventario
  cantidad: number
  referencia?: string
  motivo?: MotivoAjuste
  motivo_detalle?: string
}

export type KardexMovimiento = {
  id: number
  producto_id: number
  usuario_id: number
  fecha: string
  cantidad: number
  saldo_stock: number
  referencia: string | null
  tipo_movimiento: TipoMovimientoInventario
  motivo: MotivoAjuste | null
  motivo_detalle: string | null
}

export async function listarProductos(
  opciones: { timeoutMs?: number } = {},
): Promise<Producto[]> {
  const r = await apiFetch<Pagina<Producto>>('/api/productos/?limit=1000', {
    timeoutMs: opciones.timeoutMs,
  })
  return r.items
}

export function paginaProductos(params: {
  skip: number
  limit: number
  buscar?: string
  orden?: string
  direccion?: string
}): Promise<Pagina<Producto>> {
  const q = new URLSearchParams()
  q.set('skip', String(params.skip))
  q.set('limit', String(params.limit))
  if (params.buscar) q.set('buscar', params.buscar)
  if (params.orden) q.set('orden', params.orden)
  if (params.direccion) q.set('direccion', params.direccion)
  return apiFetch<Pagina<Producto>>(`/api/productos/?${q.toString()}`)
}

export function crearProducto(data: ProductoCreate): Promise<Producto> {
  return apiJson<Producto>('/api/productos/', 'POST', data)
}

export function actualizarProducto(id: number, data: ProductoUpdate): Promise<Producto> {
  return apiJson<Producto>(`/api/productos/${id}`, 'PUT', data)
}

export function registrarMovimiento(
  productoId: number,
  data: MovimientoStock,
): Promise<KardexMovimiento> {
  return apiJson<KardexMovimiento>(`/api/productos/${productoId}/kardex`, 'POST', data)
}

export function historialKardex(productoId: number): Promise<KardexMovimiento[]> {
  return apiFetch<KardexMovimiento[]>(`/api/productos/${productoId}/kardex`)
}
