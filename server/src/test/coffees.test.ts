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
  it('เพิ่มเมนูใหม่ ได้ 201 พร้อม id', async () => {
    const res = await sendJson('POST', '/api/coffees', {
      name: 'Flat White',
      price: 75,
      type: 'hot',
    })
    expect(res.status).toBe(201)
    const coffee = (await res.json()) as Coffee
    expect(coffee.name).toBe('Flat White')
    expect(coffee.type).toBe('hot')
    expect(typeof coffee.id).toBe('number')

    // เมนูที่เพิ่มต้องอ่านกลับมาได้
    const check = await app.request(`/api/coffees/${coffee.id}`)
    expect(check.status).toBe(200)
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
