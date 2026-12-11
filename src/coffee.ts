export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  available: boolean
}

// เมนูตั้งต้น: ครบทั้งสามประเภท และมีเมนูที่ไม่พร้อมขาย (available: false) 1 รายการ
export const initialMenu: Coffee[] = [
  { id: 1, name: 'Espresso', price: 55, type: 'hot', available: true },
  { id: 2, name: 'Latte', price: 65, type: 'hot', available: true },
  { id: 3, name: 'Iced Americano', price: 60, type: 'iced', available: true },
  { id: 4, name: 'Thai Iced Coffee', price: 70, type: 'iced', available: false },
  { id: 5, name: 'Mocha Frappe', price: 85, type: 'frappe', available: true },
  { id: 6, name: 'Caramel Frappe', price: 90, type: 'frappe', available: true },
]
