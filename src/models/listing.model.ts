export interface Listing {
  id: number
  title: string
  description: string
  location: string
  pricePerNight: number
  guests: number
  type: "apartment" | "house" | "villa" | "cabin"
  amenities: string[]
  rating?: number
  host: string
}

export let listings: Listing[] = [
  {
    id: 1,
    title: "Modern Apartment in Kigali",
    description: "Clean and comfortable apartment in the city center",
    location: "Kigali",
    pricePerNight: 50,
    guests: 2,
    type: "apartment",
    amenities: ["WiFi", "Kitchen", "Parking"],
    rating: 4.5,
    host: "Yves Mugenga"
  },
  {
    id: 2,
    title: "Cozy Cabin Retreat",
    description: "Peaceful cabin surrounded by nature",
    location: "Musanze",
    pricePerNight: 80,
    guests: 4,
    type: "cabin",
    amenities: ["Fireplace", "Mountain view"],
    host: "Alice"
  },
  {
    id: 3,
    title: "Luxury Villa",
    description: "Spacious villa with pool",
    location: "Rubavu",
    pricePerNight: 200,
    guests: 6,
    type: "villa",
    amenities: ["Pool", "WiFi", "Chef"],
    rating: 5,
    host: "Bob"
  }
]