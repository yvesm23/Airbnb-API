import { Request, Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export const createListing = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, location, pricePerNight, guests, type, amenities } = req.body;
    if (!title || !description || !location || !pricePerNight || !guests || !type) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    if (!req.userId) return res.status(401).json({ error: "Unauthorized" });
    const newListing = await prisma.listing.create({
      data: {
        title,
        description,
        location,
        pricePerNight: Number(pricePerNight),
        guests: Number(guests),
        type: type as any,
        amenities: amenities || [],
        hostId: req.userId,
      },
    });
    res.status(201).json(newListing);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create listing" });
  }
};

export const updateListing = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (listing.hostId !== req.userId && req.role !== "ADMIN") {
      return res.status(403).json({ error: "Permission denied" });
    }
    const { type, ...rest } = req.body;
    const updateData: any = { ...rest };
    if (type) updateData.type = type as any;
    const updated = await prisma.listing.update({ where: { id }, data: updateData });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update listing" });
  }
};

export const deleteListing = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (listing.hostId !== req.userId && req.role !== "ADMIN") {
      return res.status(403).json({ error: "Permission denied" });
    }
    await prisma.listing.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete listing" });
  }
};

export const getAllListings = async (req: Request, res: Response) => {
  try {
    const listings = await prisma.listing.findMany({
      include: { host: { select: { id: true, name: true, email: true } } },
    });
    res.json(listings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch listings" });
  }
};

export const getListingById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { host: { select: { id: true, name: true, email: true } } },
    });
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    res.json(listing);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch listing" });
  }
};