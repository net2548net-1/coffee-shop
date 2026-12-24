import { Hono } from 'hono'

export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  available: boolean
  description: string
}

// ข้อมูลอยู่ในหน่วยความจำ: ปิดเซิร์ฟเวอร์แล้วข้อมูลที่เพิ่ม/แก้/ลบจะกลับไปเป็นค่าเริ่มต้น
export const initialMenu: Coffee[] = [
  { id: 1, name: 'Espresso', price: 50, type: 'hot', available: true, description: 'กาแฟเข้มข้น' },
  { id: 2, name: 'Latte', price: 70, type: 'iced', available: true, description: 'นมสดตีฟองนุ่ม' },
  { id: 3, name: 'Mocha', price: 70, type: 'frappe', available: false, description: 'ช็อกโกแลตผสมกาแฟ' },
  { id: 4, name: 'Americano', price: 55, type: 'iced', available: true, description: 'กาแฟดำเย็น' },
  { id: 5, name: 'Cappuccino', price: 60, type: 'hot', available: true, description: 'ฟองนมหนา' },
]

let nextId = 6

function isCoffeeType(value: unknown): value is CoffeeType {
  return value === 'hot' || value === 'iced' || value === 'frappe'
}

async function readJson(request: Request): Promise<Partial<Coffee> | undefined> {
  try {
    const data: unknown = await request.json()
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined
    return data as Partial<Coffee>
  } catch {
    return undefined
  }
}

// ทุก endpoint อยู่ใต้ /api
export const app = new Hono()
  .get('/api/hello', (c) => c.json({ message: 'Hello from Hono' }))

  // อ่านเมนูทั้งหมด
  .get('/api/coffees', (c) => c.json(initialMenu))

  // อ่านเมนูตาม id (ต้องใช้ .find() ค้นหาจากค่าของ property id ไม่ใช่ตำแหน่งในตัวแปรชุด)
  .get('/api/coffees/:id', (c) => {
    const id = Number(c.req.param('id'))
    const coffee = initialMenu.find((item) => item.id === id)
    if (!coffee) return c.json({ error: `ไม่พบกาแฟ id ${c.req.param('id')}` }, 404)
    return c.json(coffee, 200)
  })

  // เพิ่มเมนูใหม่
  .post('/api/coffees', async (c) => {
    const body = await readJson(c.req.raw)
    if (!body) return c.json({ error: 'ข้อมูลที่ส่งมาไม่ใช่ JSON ที่ถูกต้อง' }, 400)

    if (!body.name || !body.type || body.price === undefined) {
      return c.json({ error: 'กรุณาส่ง name, type และ price' }, 400)
    }
    if (typeof body.name !== 'string' || typeof body.price !== 'number' || body.price < 0) {
      return c.json({ error: 'name ต้องเป็นข้อความ และ price ต้องเป็นตัวเลขที่ไม่ติดลบ' }, 400)
    }
    if (!isCoffeeType(body.type)) {
      return c.json({ error: 'type ต้องเป็น hot, iced หรือ frappe' }, 400)
    }
    if (body.description !== undefined && typeof body.description !== 'string') {
      return c.json({ error: 'description ต้องเป็นข้อความ' }, 400)
    }

    const coffee: Coffee = {
      id: nextId++,
      name: body.name,
      price: body.price,
      type: body.type,
      available: true,
      description: body.description ?? '', // ไม่ส่งมาให้ใช้ข้อความว่าง
    }
    initialMenu.push(coffee)
    return c.json(coffee, 201)
  })

  // แก้ไขเมนูบางฟิลด์ (ฟิลด์ที่ไม่ส่งมาคงค่าเดิม)
  .patch('/api/coffees/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const coffee = initialMenu.find((item) => item.id === id)
    if (!coffee) return c.json({ error: `ไม่พบกาแฟ id ${c.req.param('id')}` }, 404)

    const body = await readJson(c.req.raw)
    if (!body) return c.json({ error: 'ข้อมูลที่ส่งมาไม่ใช่ JSON ที่ถูกต้อง' }, 400)

    if (body.name !== undefined && (typeof body.name !== 'string' || body.name === '')) {
      return c.json({ error: 'name ต้องเป็นข้อความที่ไม่ว่าง' }, 400)
    }
    if (body.price !== undefined && (typeof body.price !== 'number' || body.price < 0)) {
      return c.json({ error: 'price ต้องเป็นตัวเลขที่ไม่ติดลบ' }, 400)
    }
    if (body.type !== undefined && !isCoffeeType(body.type)) {
      return c.json({ error: 'type ต้องเป็น hot, iced หรือ frappe' }, 400)
    }
    if (body.available !== undefined && typeof body.available !== 'boolean') {
      return c.json({ error: 'available ต้องเป็น true หรือ false' }, 400)
    }
    if (body.description !== undefined && typeof body.description !== 'string') {
      return c.json({ error: 'description ต้องเป็นข้อความ' }, 400)
    }

    if (body.name !== undefined) coffee.name = body.name
    if (body.price !== undefined) coffee.price = body.price
    if (body.type !== undefined) coffee.type = body.type
    if (body.available !== undefined) coffee.available = body.available
    if (body.description !== undefined) coffee.description = body.description
    return c.json(coffee, 200)
  })

  // ลบเมนู (สำเร็จตอบ 204 ไม่มี Body)
  .delete('/api/coffees/:id', (c) => {
    const id = Number(c.req.param('id'))
    const index = initialMenu.findIndex((item) => item.id === id)
    if (index === -1) return c.json({ error: `ไม่พบกาแฟ id ${c.req.param('id')}` }, 404)
    initialMenu.splice(index, 1)
    return c.body(null, 204)
  })
