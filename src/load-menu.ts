import { readFile } from 'node:fs/promises'
import type { Coffee, CoffeeType } from './coffee.ts'

function isCoffeeType(value: unknown): value is CoffeeType {
  return value === 'hot' || value === 'iced' || value === 'frappe'
}

// รับ unknown เพราะข้อมูลมาจากภายนอก (JSON) ยังไม่รู้ว่ารูปร่างจริงเป็นอย่างไร
export function isCoffee(value: unknown): value is Coffee {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value && typeof value.id === 'number' &&
    'name' in value && typeof value.name === 'string' &&
    'price' in value && typeof value.price === 'number' &&
    'type' in value && isCoffeeType(value.type) &&
    'available' in value && typeof value.available === 'boolean'
  )
}

// อ่านไฟล์ JSON เก็บเฉพาะรายการที่ผ่านการตรวจ และเตือนรายการที่ไม่ผ่าน
export async function loadMenu(path: string): Promise<Coffee[]> {
  const text = await readFile(path, 'utf-8')
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data)) {
    throw new Error(`${path}: ข้อมูลต้องเป็นตัวแปรชุด`)
  }
  const items: unknown[] = data
  const menu: Coffee[] = []
  items.forEach((item, index) => {
    if (isCoffee(item)) {
      menu.push(item)
    } else {
      console.warn(`คำเตือน: รายการที่ ${index + 1} ไม่ผ่านการตรวจ ข้ามไป`, item)
    }
  })
  return menu
}
