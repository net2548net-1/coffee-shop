import { Hono } from 'hono'
import { createCoffeeRoute } from './routes/coffees.ts'
import { CoffeeService } from './services/CoffeeService.ts'
import type { Coffee, CoffeeRepository } from './services/CoffeeService.ts'

export type { Coffee, CoffeeType, NewCoffee } from './services/CoffeeService.ts'

// เมนูตั้งต้น (ข้อมูลอยู่ในหน่วยความจำ ปิดเซิร์ฟเวอร์แล้วกลับเป็นค่านี้)
export const initialMenu: Coffee[] = [
  { id: 1, name: 'Espresso', price: 50, type: 'hot', available: true, description: 'กาแฟเข้มข้น' },
  { id: 2, name: 'Latte', price: 70, type: 'iced', available: true, description: 'นมสดตีฟองนุ่ม' },
  { id: 3, name: 'Mocha', price: 70, type: 'frappe', available: false, description: 'ช็อกโกแลตผสมกาแฟ' },
  { id: 4, name: 'Americano', price: 55, type: 'iced', available: true, description: 'กาแฟดำเย็น' },
  { id: 5, name: 'Cappuccino', price: 60, type: 'hot', available: true, description: 'ฟองนมหนา' },
]

// ประกอบแอป: ส่ง Repository เข้ามาได้ (ในเทสต์ส่ง Service ใหม่เข้ามาเพื่อไม่ให้ข้อมูลปนกัน)
export function createApp(repository: CoffeeRepository = new CoffeeService(initialMenu)) {
  return new Hono()
    .get('/api/hello', (c) => c.json({ message: 'Hello from Hono' }))
    .route('/api/coffees', createCoffeeRoute(repository))
}

export const app = createApp()
