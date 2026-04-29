export interface User {
  id: number
  name: string
  email: string
  username: string
  phone: string
  role: "host" | "guest"
  avatar?: string
  bio?: string
}

export let users: User[] = [
  {
    id: 1,
    name: "Yves Mugenga",
    email: "yves@example.com",
    username: "yvesm",
    phone: "123456789",
    role: "host"
  },
  {
    id: 2,
    name: "Alice",
    email: "alice@example.com",
    username: "alice01",
    phone: "987654321",
    role: "guest"
  },
  {
    id: 3,
    name: "Bob",
    email: "bob@example.com",
    username: "bob02",
    phone: "555555555",
    role: "host"
  }
]