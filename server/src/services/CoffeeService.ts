export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  description: string
  available: boolean
}

// ข้อมูลของเมนูใหม่ (ยังไม่มี id เพราะ Service เป็นผู้กำหนดให้)
export type NewCoffee = Omit<Coffee, 'id'>

// Repository: สัญญาว่าที่เก็บข้อมูลต้องทำอะไรได้บ้าง
// Controller (routes) รู้จักแค่ interface นี้ ไม่รู้ว่าข้างในเก็บข้อมูลอย่างไร
export interface CoffeeRepository {
  findAll(): Promise<Coffee[]>
  findById(id: number): Promise<Coffee | undefined>
  create(data: NewCoffee): Promise<Coffee>
  update(id: number, data: Partial<NewCoffee>): Promise<Coffee | undefined>
  remove(id: number): Promise<boolean>
}

// Model + การจัดการข้อมูลเก็บในหน่วยความจำ ไม่รู้จัก HTTP (ไม่มี Request/Response)
export class CoffeeService implements CoffeeRepository {
  // #private: เข้าถึงได้เฉพาะภายในคลาส
  #coffees: Coffee[] = []
  #nextId = 1

  constructor(initialCoffees: NewCoffee[] = []) {
    for (const data of initialCoffees) {
      this.#coffees.push(this.#build(data))
    }
  }

  // สร้างเมนูพร้อม id ใหม่ (เลือกเฉพาะฟิลด์ที่ต้องการ ไม่รับ id จากภายนอก)
  #build(data: NewCoffee): Coffee {
    return {
      id: this.#nextId++,
      name: data.name,
      price: data.price,
      type: data.type,
      description: data.description,
      available: data.available,
    }
  }

  // คืนสำเนาเสมอ เพื่อไม่ให้โค้ดภายนอกแก้ข้อมูลในคลาสโดยตรง
  async findAll(): Promise<Coffee[]> {
    return this.#coffees.map((coffee) => ({ ...coffee }))
  }

  async findById(id: number): Promise<Coffee | undefined> {
    const coffee = this.#coffees.find((item) => item.id === id)
    return coffee ? { ...coffee } : undefined
  }

  async create(data: NewCoffee): Promise<Coffee> {
    const coffee = this.#build(data)
    this.#coffees.push(coffee)
    return { ...coffee }
  }

  // แก้เฉพาะฟิลด์ที่ส่งมา ไม่พบ id คืน undefined
  async update(id: number, data: Partial<NewCoffee>): Promise<Coffee | undefined> {
    const coffee = this.#coffees.find((item) => item.id === id)
    if (!coffee) return undefined
    if (data.name !== undefined) coffee.name = data.name
    if (data.price !== undefined) coffee.price = data.price
    if (data.type !== undefined) coffee.type = data.type
    if (data.description !== undefined) coffee.description = data.description
    if (data.available !== undefined) coffee.available = data.available
    return { ...coffee }
  }

  // ลบสำเร็จคืน true ไม่พบ id คืน false
  async remove(id: number): Promise<boolean> {
    const index = this.#coffees.findIndex((item) => item.id === id)
    if (index === -1) return false
    this.#coffees.splice(index, 1)
    return true
  }
}
