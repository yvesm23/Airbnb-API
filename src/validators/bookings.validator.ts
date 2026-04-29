import { z } from "zod";

export const createBookingSchema = z.object({
  listingId: z.number().int().positive("Invalid listing ID"),
  checkIn: z.string().datetime("Invalid check-in date format"),
  checkOut: z.string().datetime("Invalid check-out date format"),
}).strict()
  .refine((data) => new Date(data.checkIn) < new Date(data.checkOut), {
    message: "checkIn must be before checkOut",
    path: ["checkIn"],
  })
  .refine((data) => new Date(data.checkIn) > new Date(), {
    message: "checkIn must be in the future",
    path: ["checkIn"],
  });

export const updateBookingSchema = z.object({
  checkIn: z.string().datetime().optional(),
  checkOut: z.string().datetime().optional(),
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).optional(),
}).strict()
  .refine((data) => {
    if (data.checkIn && data.checkOut) {
      return new Date(data.checkIn) < new Date(data.checkOut);
    }
    return true;
  }, {
    message: "checkIn must be before checkOut",
    path: ["checkIn"],
  });

export const bookingIdParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive("Invalid booking ID")),
});