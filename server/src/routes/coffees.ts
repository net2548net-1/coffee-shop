import { Hono } from 'hono'
import type { CoffeeRepository, CoffeeType, NewCoffee } from '../services/CoffeeService.ts'

type Validated<T> = { ok: true; data: T } | { ok: false; error: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCoffeeType(value: unknown): value is CoffeeType {
  return value === 'hot' || value === 'iced' || value === 'frappe'
}

// ตรวจข้อมูลสำหรับ POST: ต้องมี name, type, price ส่วน description ไม่ส่งมาให้เป็นข้อความว่าง
function validateNewCoffee(input: unknown): Validated<NewCoffee> {
  if (!isRecord(input)) return { ok: false, error: 'ข้อมูลที่ส่งมาไม่ใช่ JSON object ที่ถูกต้อง' }
  const { name, price, type, available, description } = input

  if (name === undefined || price === undefined || type === undefined) {
    return { ok: false, error: 'กรุณาส่ง name, type และ price' }
  }
  if (typeof name !== 'string' || name.trim() === '') {
    return { ok: false, error: 'name ต้องเป็นข้อความที่ไม่ว่าง' }
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return { ok: false, error: 'price ต้องเป็นตัวเลขที่ไม่ติดลบ' }
  }
  if (!isCoffeeType(type)) {
    return { ok: false, error: 'type ต้องเป็น hot, iced หรือ frappe' }
  }
  if (available !== undefined && typeof available !== 'boolean') {
    return { ok: false, error: 'available ต้องเป็น true หรือ false' }
  }
  if (description !== undefined && typeof description !== 'string') {
    return { ok: false, error: 'description ต้องเป็นข้อความ' }
  }
  return {
    ok: true,
    data: { name, price, type, available: available ?? true, description: description ?? '' },
  }
}

// ตรวจข้อมูลสำหรับ PATCH: ส่งมาเฉพาะฟิลด์ที่ต้องการแก้ ต้องมีอย่างน้อย 1 ฟิลด์
function validatePatch(input: unknown): Validated<Partial<NewCoffee>> {
  if (!isRecord(input)) return { ok: false, error: 'ข้อมูลที่ส่งมาไม่ใช่ JSON object ที่ถูกต้อง' }
  const { name, price, type, available, description } = input
  const data: Partial<NewCoffee> = {}

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return { ok: false, error: 'name ต้องเป็นข้อความที่ไม่ว่าง' }
    }
    data.name = name
  }
  if (price !== undefined) {
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
      return { ok: false, error: 'price ต้องเป็นตัวเลขที่ไม่ติดลบ' }
    }
    data.price = price
  }
  if (type !== undefined) {
    if (!isCoffeeType(type)) return { ok: false, error: 'type ต้องเป็น hot, iced หรือ frappe' }
    data.type = type
  }
  if (available !== undefined) {
    if (typeof available !== 'boolean') {
      return { ok: false, error: 'available ต้องเป็น true หรือ false' }
    }
    data.available = available
  }
  if (description !== undefined) {
    if (typeof description !== 'string') return { ok: false, error: 'description ต้องเป็นข้อความ' }
    data.description = description
  }
  if (Object.keys(data).length === 0) return { ok: false, error: 'ไม่มีข้อมูลให้แก้ไข' }
  return { ok: true, data }
}

// Controller: รับ Request → ตรวจข้อมูล → เรียก Repository → ตอบ Response พร้อม Status Code
export function createCoffeeRoute(repository: CoffeeRepository) {
  return new Hono()
    .get('/', async (c) => c.json(await repository.findAll()))

    .get('/:id', async (c) => {
      const coffee = await repository.findById(Number(c.req.param('id')))
      if (!coffee) return c.json({ error: `ไม่พบกาแฟ id ${c.req.param('id')}` }, 404)
      return c.json(coffee, 200)
    })

    .post('/', async (c) => {
      const body: unknown = await c.req.json().catch(() => undefined)
      const result = validateNewCoffee(body)
      if (!result.ok) return c.json({ error: result.error }, 400)
      return c.json(await repository.create(result.data), 201)
    })

    .patch('/:id', async (c) => {
      const body: unknown = await c.req.json().catch(() => undefined)
      const result = validatePatch(body)
      if (!result.ok) return c.json({ error: result.error }, 400)
      const coffee = await repository.update(Number(c.req.param('id')), result.data)
      if (!coffee) return c.json({ error: `ไม่พบกาแฟ id ${c.req.param('id')}` }, 404)
      return c.json(coffee, 200)
    })

    .delete('/:id', async (c) => {
      const removed = await repository.remove(Number(c.req.param('id')))
      if (!removed) return c.json({ error: `ไม่พบกาแฟ id ${c.req.param('id')}` }, 404)
      return c.body(null, 204)
    })
}
