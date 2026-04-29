import { z } from "zod";

// Must match the ListingType enum in your Prisma schema
const ListingTypeEnum = z.enum(["APARTMENT", "HOUSE", "STUDIO", "HOTEL_ROOM", "VILLA", "CABIN"]);

export const createListingSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10),
  location: z.string().min(2),
  pricePerNight: z.number().positive(),
  guests: z.number().int().positive(),
  type: ListingTypeEnum,
  amenities: z.array(z.string()).optional().default([]),
});

export const updateListingSchema = createListingSchema.partial();