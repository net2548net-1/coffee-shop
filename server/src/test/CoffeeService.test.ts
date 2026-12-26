import { describe, it, expect } from 'vitest'
import { CoffeeService } from '../services/CoffeeService.ts'
import type { NewCoffee } from '../services/CoffeeService.ts'

const espresso: NewCoffee = {
  name: 'Espresso',
  price: 50,
  type: 'hot',
  available: true,
  description: 'Italian Style',
}
const latte: NewCoffee = {
  name: 'Latte',
  price: 70,
  type: 'iced',
  available: true,
  description: 'Milk',
}

describe('CoffeeService (in-memory)', () => {
  it('findAll แสดงเมนูทั้งหมด พร้อม id ที่ Service กำหนดให้', async () => {
    const service = new CoffeeService([espresso, latte])
    expect(await service.findAll()).toEqual([
      { id: 1, ...espresso },
      { id: 2, ...latte },
    ])
  })

  it('findAll คืนสำเนา: แก้ผลลัพธ์แล้วข้อมูลใน Service ไม่เปลี่ยน', async () => {
    const service = new CoffeeService([espresso])
    const list = await service.findAll()
    list.pop()
    expect(await service.findAll()).toHaveLength(1)
  })

  it('findById เจอคืนเมนู ไม่เจอคืน undefined', async () => {
    const service = new CoffeeService([espresso, latte])
    expect((await service.findById(2))?.name).toBe('Latte')
    expect(await service.findById(999)).toBeUndefined()
  })

  it('create เพิ่มเมนูใหม่และได้ id ต่อจากเดิม', async () => {
    const service = new CoffeeService([espresso])
    const created = await service.create(latte)
    expect(created).toEqual({ id: 2, ...latte })
    expect(await service.findAll()).toHaveLength(2)
  })

  it('update แก้เฉพาะฟิลด์ที่ส่งมา (available = false) ฟิลด์อื่นคงเดิม', async () => {
    const service = new CoffeeService([espresso])
    const updated = await service.update(1, { available: false })
    expect(updated).toEqual({ id: 1, ...espresso, available: false })
    expect((await service.findById(1))?.available).toBe(false)
  })

  it('update ไม่พบ id คืน undefined', async () => {
    const service = new CoffeeService([espresso])
    expect(await service.update(999, { price: 10 })).toBeUndefined()
  })

  it('remove ลบสำเร็จคืน true ลบซ้ำคืน false', async () => {
    const service = new CoffeeService([espresso, latte])
    expect(await service.remove(1)).toBe(true)
    expect(await service.remove(1)).toBe(false)
    expect(await service.findAll()).toHaveLength(1)
  })

  it('id ไม่ถูกใช้ซ้ำหลังลบเมนู', async () => {
    const service = new CoffeeService([espresso])
    await service.remove(1)
    const created = await service.create(latte)
    expect(created.id).toBe(2)
  })
})
