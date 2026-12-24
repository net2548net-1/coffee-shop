import { describe, it, expect } from 'vitest'
import { app, type Coffee } from '../app.ts'

// app.request() ส่ง Request เข้า app โดยตรง ไม่ต้องเปิด server จริง
function sendJson(method: string, path: string, body: unknown) {
  return app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

// สร้างเมนูใหม่ไว้ใช้ในเทสต์ที่ต้องแก้/ลบ เพื่อไม่ให้กระทบเมนูตั้งต้น
async function createCoffee(name: string): Promise<Coffee> {
  const res = await sendJson('POST', '/api/coffees', { name, price: 80, type: 'iced' })
  return (await res.json()) as Coffee
}

describe('GET /api/coffees', () => {
  it('แสดงเมนูทั้งหมด', async () => {
    const res = await app.request('/api/coffees')
    expect(res.status).toBe(200)
    expect(Array.isArray(await res.json())).toBe(true)
  })

  it('แสดงเมนู id เดียว', async () => {
    const res = await app.request('/api/coffees/1')
    expect(res.status).toBe(200)
    const coffee = (await res.json()) as Coffee
    expect(coffee.id).toBe(1)
    expect(Array.isArray(coffee)).toBe(false)
  })

  it('ไม่พบเมนู id ที่ไม่มี ได้ 404', async () => {
    const res = await app.request('/api/coffees/999')
    expect(res.status).toBe(404)
  })
})

describe('POST /api/coffees', () => {
  it('เพิ่มเมนูใหม่ ได้ 201 และ description เริ่มต้นเป็นข้อความว่าง', async () => {
    const res = await sendJson('POST', '/api/coffees', {
      name: 'Flat White',
      price: 75,
      type: 'hot',
    })
    expect(res.status).toBe(201)
    const coffee = (await res.json()) as Coffee
    expect(coffee.name).toBe('Flat White')
    expect(coffee.type).toBe('hot')
    expect(coffee.description).toBe('')
    expect(typeof coffee.id).toBe('number')

    // เมนูที่เพิ่มต้องอ่านกลับมาได้
    const check = await app.request(`/api/coffees/${coffee.id}`)
    expect(check.status).toBe(200)
  })

  it('ส่ง description มาด้วย ต้องเก็บค่านั้น', async () => {
    const res = await sendJson('POST', '/api/coffees', {
      name: 'Dirty',
      price: 85,
      type: 'iced',
      description: 'เอสเปรสโซ่ราดนมเย็น',
    })
    expect(res.status).toBe(201)
    expect(((await res.json()) as Coffee).description).toBe('เอสเปรสโซ่ราดนมเย็น')
  })

  it('ส่งข้อมูลไม่ครบ ได้ 400', async () => {
    const res = await sendJson('POST', '/api/coffees', { name: 'No Price' })
    expect(res.status).toBe(400)
  })

  it('type ไม่ถูกต้อง ได้ 400', async () => {
    const res = await sendJson('POST', '/api/coffees', {
      name: 'Warm Latte',
      price: 60,
      type: 'warm',
    })
    expect(res.status).toBe(400)
  })
})

describe('PATCH /api/coffees/:id', () => {
  it('แก้ราคา ได้ 200 และฟิลด์อื่นคงเดิม', async () => {
    const created = await createCoffee('Patch Me')
    const res = await sendJson('PATCH', `/api/coffees/${created.id}`, { price: 95 })
    expect(res.status).toBe(200)
    const updated = (await res.json()) as Coffee
    expect(updated.price).toBe(95)
    expect(updated.name).toBe('Patch Me')
    expect(updated.type).toBe('iced')
  })

  it('ไม่พบเมนู ได้ 404', async () => {
    const res = await sendJson('PATCH', '/api/coffees/999', { price: 95 })
    expect(res.status).toBe(404)
  })

  it('ข้อมูลไม่ถูกต้อง ได้ 400', async () => {
    const res = await sendJson('PATCH', '/api/coffees/1', { price: 'free' })
    expect(res.status).toBe(400)
  })
})

describe('DELETE /api/coffees/:id', () => {
  it('ลบเมนู ได้ 204 และอ่านกลับมาไม่ได้อีก', async () => {
    const created = await createCoffee('Delete Me')
    const res = await app.request(`/api/coffees/${created.id}`, { method: 'DELETE' })
    expect(res.status).toBe(204)

    const check = await app.request(`/api/coffees/${created.id}`)
    expect(check.status).toBe(404)
  })

  it('ไม่พบเมนู ได้ 404', async () => {
    const res = await app.request('/api/coffees/999', { method: 'DELETE' })
    expect(res.status).toBe(404)
  })
})
