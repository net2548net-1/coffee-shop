import type { Coffee } from './coffee.ts'

// คืนเฉพาะเมนูที่พร้อมขาย
export function listAvailable(menu: Coffee[]): Coffee[] {
  return menu.filter((coffee) => coffee.available)
}

// ค้นหาเมนูจาก id (ไม่เจอได้ undefined)
export function findCoffee(menu: Coffee[], id: number): Coffee | undefined {
  return menu.find((coffee) => coffee.id === id)
}

// รวมราคาตามรายการ id ที่สั่ง (id ซ้ำได้) ถ้าไม่พบหรือไม่พร้อมขายให้ throw
export function orderTotal(menu: Coffee[], ids: number[]): number {
  let total = 0
  for (const id of ids) {
    const coffee = findCoffee(menu, id)
    if (coffee === undefined) {
      throw new Error(`ไม่พบเมนูรหัส ${id}`)
    }
    if (!coffee.available) {
      throw new Error(`เมนู "${coffee.name}" (รหัส ${id}) ไม่พร้อมขาย`)
    }
    total += coffee.price
  }
  return total
}

// เพิ่มเมนูด้วย push ถ้า id ซ้ำให้ throw
export function addCoffee(menu: Coffee[], coffee: Coffee): void {
  if (menu.some((item) => item.id === coffee.id)) {
    throw new Error(`รหัสเมนู ${coffee.id} ซ้ำกับเมนูที่มีอยู่`)
  }
  menu.push(coffee)
}

// ลบเมนูด้วย findIndex + splice คืน true เมื่อลบสำเร็จ
export function removeCoffee(menu: Coffee[], id: number): boolean {
  const index = menu.findIndex((coffee) => coffee.id === id)
  if (index === -1) return false
  menu.splice(index, 1)
  return true
}

// ราคาเฉลี่ย (ตัวแปรชุดว่างให้คืน 0)
export function averagePrice(menu: Coffee[]): number {
  if (menu.length === 0) return 0
  const sum = menu.reduce((total, coffee) => total + coffee.price, 0)
  return sum / menu.length
}

// งาน 2.2 ข้อ 2.1: เมนูที่ราคาอยู่ระหว่าง min ถึง max (รวมสองค่า) เรียงถูกไปแพง
// filter สร้างตัวแปรชุดใหม่ จึงเรียงต่อได้โดยไม่แก้ลำดับของ menu ที่รับเข้ามา
export function listByPriceRange(menu: Coffee[], min: number, max: number): Coffee[] {
  return menu
    .filter((coffee) => coffee.price >= min && coffee.price <= max)
    .sort((a, b) => a.price - b.price)
}

// งาน 2.2 ข้อ 2.2: นับจำนวนเมนูแต่ละประเภท
export function countByType(menu: Coffee[]): { hot: number; iced: number; frappe: number } {
  const counts = { hot: 0, iced: 0, frappe: 0 }
  for (const coffee of menu) {
    counts[coffee.type] += 1
  }
  return counts
}
