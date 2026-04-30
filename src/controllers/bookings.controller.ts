import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";
import { sendEmail } from "../config/email";
import {
  bookingConfirmationEmail,
  bookingCancellationEmail,
} from "../templates/emails";

// Create a booking (GUEST only)
export const createBooking = async (req: AuthRequest, res: Response) => {
  try {
    const { listingId, checkIn, checkOut } = req.body;
    if (!listingId || !checkIn || !checkOut) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkInDate >= checkOutDate || checkInDate < new Date()) {
      return res.status(400).json({ error: "Invalid dates" });
    }

    const listing = await prisma.listing.findUnique({ where: { id: Number(listingId) } });
    if (!listing) return res.status(404).json({ error: "Listing not found" });

    // Check for conflicting bookings
    const conflict = await prisma.booking.findFirst({
      where: {
        listingId: Number(listingId),
        status: "CONFIRMED",
        AND: [{ checkIn: { lt: checkOutDate } }, { checkOut: { gt: checkInDate } }],
      },
    });
    if (conflict) return res.status(409).json({ error: "Dates already booked" });

    const days = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 3600 * 24));
    const totalPrice = days * listing.pricePerNight;

    const booking = await prisma.booking.create({
      data: {
        guestId: req.userId!,
        listingId: Number(listingId),
        checkIn: checkInDate,
        checkOut: checkOutDate,
        totalPrice,
        status: "PENDING",
      },
      include: { listing: true, guest: { select: { id: true, name: true, email: true } } },
    });

    // Send confirmation email
    const guest = booking.guest;
    const checkInStr = checkInDate.toLocaleDateString();
    const checkOutStr = checkOutDate.toLocaleDateString();
    try {
      await sendEmail(
        guest.email,
        "Booking Confirmed",
        bookingConfirmationEmail(
          guest.name,
          listing.title,
          listing.location,
          checkInStr,
          checkOutStr,
          totalPrice
        )
      );
    } catch (emailErr) {
      console.error("Booking confirmation email failed:", emailErr);
    }

    res.status(201).json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create booking" });
  }
};

// Cancel booking (owner or ADMIN)
export const cancelBooking = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { guest: true, listing: true },
    });
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    // Permission check
    if (booking.guestId !== req.userId && req.role !== "ADMIN") {
      return res.status(403).json({ error: "You can only cancel your own bookings" });
    }
    if (booking.status === "CANCELLED") {
      return res.status(400).json({ error: "Booking already cancelled" });
    }

    // Update status
    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
      include: { listing: true, guest: true },
    });

    // Send cancellation email
    const guest = updated.guest;
    const listing = updated.listing;
    const checkInStr = updated.checkIn.toLocaleDateString();
    const checkOutStr = updated.checkOut.toLocaleDateString();
    try {
      await sendEmail(
        guest.email,
        "Booking Cancelled",
        bookingCancellationEmail(
          guest.name,
          listing.title,
          checkInStr,
          checkOutStr
        )
      );
    } catch (emailErr) {
      console.error("Cancellation email failed:", emailErr);
    }

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
};

// Get bookings for the logged-in guest
export const getUserBookings = async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { guestId: req.userId },
      include: { listing: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
};