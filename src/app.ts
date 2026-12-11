import type { Coffee } from './coffee.ts'
import { initialMenu } from './coffee.ts'
import { CoffeeMenu } from './coffee-menu.ts'
import { loadMenu } from './load-menu.ts'
import {
  addCoffee,
  averagePrice,
  countByType,
  findCoffee,
  listAvailable,
  listByPriceRange,
  orderTotal,
  removeCoffee,
} from './menu-functions.ts'

console.log('จำนวนเมนูใน initialMenu (ตอนเริ่ม):', initialMenu.length)

// ===== ส่วนที่ 1: ฟังก์ชันกับสำเนาของ initialMenu =====
console.log('\n=== ส่วนที่ 1: ฟังก์ชัน ===')
const menu: Coffee[] = initialMenu.map((coffee) => ({ ...coffee }))

console.log('เมนูที่พร้อมขาย:')
for (const coffee of listAvailable(menu)) {
  console.log(`  #${coffee.id} ${coffee.name} ${coffee.price} บาท (${coffee.type})`)
}

console.log('ค้นหา id 2:', findCoffee(menu, 2)?.name ?? 'ไม่พบ')
console.log('ค้นหา id 99:', findCoffee(menu, 99)?.name ?? 'ไม่พบ')

try {
  console.log('ออร์เดอร์ [1, 2, 2]:', orderTotal(menu, [1, 2, 2]), 'บาท')
} catch (error) {
  console.log('ผิดพลาด:', error instanceof Error ? error.message : error)
}
try {
  console.log('ออร์เดอร์ [1, 4]:', orderTotal(menu, [1, 4]), 'บาท')
} catch (error) {
  console.log('ผิดพลาด:', error instanceof Error ? error.message : error)
}
try {
  console.log('ออร์เดอร์ [1, 99]:', orderTotal(menu, [1, 99]), 'บาท')
} catch (error) {
  console.log('ผิดพลาด:', error instanceof Error ? error.message : error)
}

addCoffee(menu, { id: 7, name: 'Cocoa', price: 60, type: 'hot', available: true })
console.log('เพิ่ม id 7 แล้ว เหลือ', menu.length, 'เมนู')
try {
  addCoffee(menu, { id: 7, name: 'Cocoa ซ้ำ', price: 60, type: 'hot', available: true })
} catch (error) {
  console.log('ผิดพลาด:', error instanceof Error ? error.message : error)
}
console.log('ลบ id 7:', removeCoffee(menu, 7), '| ลบ id 99:', removeCoffee(menu, 99))
console.log('ราคาเฉลี่ย:', averagePrice(menu).toFixed(2), 'บาท')

// ===== ส่วนที่ 2: คลาส CoffeeMenu =====
console.log('\n=== ส่วนที่ 2: คลาส CoffeeMenu ===')
const shop = new CoffeeMenu(initialMenu)
console.log('จำนวนเมนู:', shop.count)

console.log('เมนูที่พร้อมขาย:')
for (const coffee of shop.listAvailable()) {
  console.log(`  #${coffee.id} ${coffee.name} ${coffee.price} บาท (${coffee.type})`)
}
console.log('เมนูประเภท iced:', shop.listByType('iced').map((coffee) => coffee.name))

console.log('ค้นหา id 5:', shop.findById(5)?.name ?? 'ไม่พบ')
console.log('ค้นหา id 99:', shop.findById(99)?.name ?? 'ไม่พบ')

try {
  console.log('ออร์เดอร์ [1, 2, 2]:', shop.orderTotal([1, 2, 2]), 'บาท')
} catch (error) {
  console.log('ผิดพลาด:', error instanceof Error ? error.message : error)
}
try {
  console.log('ออร์เดอร์ [1, 4]:', shop.orderTotal([1, 4]), 'บาท')
} catch (error) {
  console.log('ผิดพลาด:', error instanceof Error ? error.message : error)
}

shop.add({ id: 7, name: 'Cocoa', price: 60, type: 'hot', available: true })
console.log('เพิ่ม id 7 แล้ว จำนวนเมนู:', shop.count)
console.log('ลบ id 7:', shop.remove(7), '| ลบ id 99:', shop.remove(99))
console.log('จำนวนเมนู:', shop.count)
console.log('ราคาเฉลี่ย:', shop.averagePrice().toFixed(2), 'บาท')

// ===== ส่วนที่ 3 (งาน 2.2): โหลดเมนูจาก data/menu.json =====
console.log('\n=== ส่วนที่ 3: โหลดเมนูจากไฟล์ ===')
const loaded = await loadMenu('data/menu.json')
console.log('โหลดได้', loaded.length, 'รายการ')

console.log('เมนูราคา 60 ถึง 80 (ถูกไปแพง):')
for (const coffee of listByPriceRange(loaded, 60, 80)) {
  console.log(`  #${coffee.id} ${coffee.name} ${coffee.price} บาท`)
}
console.log('จำนวนแต่ละประเภท:', countByType(loaded))

// ยืนยันว่าข้อมูลต้นฉบับไม่ถูกแก้
console.log('\nจำนวนเมนูใน initialMenu (ตอนจบ):', initialMenu.length)
