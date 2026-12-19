import { Hono } from 'hono'

export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  available: boolean
}

// ข้อมูลอยู่ในหน่วยความจำ: ปิดเซิร์ฟเวอร์แล้วข้อมูลที่เพิ่มจะหายไป
export const initialMenu: Coffee[] = [
  { id: 1, name: 'Espresso', price: 50, type: 'hot', available: true },
  { id: 2, name: 'Latte', price: 70, type: 'iced', available: true },
  { id: 3, name: 'Mocha', price: 70, type: 'frappe', available: false },
  { id: 4, name: 'Americano', price: 55, type: 'iced', available: true },
  { id: 5, name: 'Cappuccino', price: 60, type: 'hot', available: true },
]

let nextId = 6

function isCoffeeType(value: unknown): value is CoffeeType {
  return value === 'hot' || value === 'iced' || value === 'frappe'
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
    let body: Partial<Coffee>
    try {
      body = await c.req.json<Partial<Coffee>>()
    } catch {
      return c.json({ error: 'ข้อมูลที่ส่งมาไม่ใช่ JSON ที่ถูกต้อง' }, 400)
    }

    if (!body.name || !body.type || body.price === undefined) {
      return c.json({ error: 'กรุณาส่ง name, type และ price' }, 400)
    }
    if (typeof body.name !== 'string' || typeof body.price !== 'number' || body.price < 0) {
      return c.json({ error: 'name ต้องเป็นข้อความ และ price ต้องเป็นตัวเลขที่ไม่ติดลบ' }, 400)
    }
    if (!isCoffeeType(body.type)) {
      return c.json({ error: 'type ต้องเป็น hot, iced หรือ frappe' }, 400)
    }

    const coffee: Coffee = {
      id: nextId++,
      name: body.name,
      price: body.price,
      type: body.type,
      available: true,
    }
    initialMenu.push(coffee)
    return c.json(coffee, 201)
  })
