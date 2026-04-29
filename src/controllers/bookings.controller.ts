import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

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
    res.status(201).json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create booking" });
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    if (booking.guestId !== req.userId && req.role !== "ADMIN") {
      return res.status(403).json({ error: "Permission denied" });
    }
    if (booking.status === "CANCELLED") {
      return res.status(400).json({ error: "Already cancelled" });
    }
    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
};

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