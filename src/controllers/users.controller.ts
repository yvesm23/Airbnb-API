import { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma";

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, username: true, role: true, createdAt: true },
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, username: true, role: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, username, password, role } = req.body;
    if (!name || !email || !username || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const bcrypt = await import("bcrypt");
    const hashed = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { name, email, username, password: hashed, role: role === "HOST" ? "HOST" : "GUEST" },
      select: { id: true, name: true, email: true, username: true, role: true },
    });
    res.status(201).json({ message: "User created", user: newUser });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const { name, email, username, role } = req.body;
    const userExists = await prisma.user.findUnique({ where: { id } });
    if (!userExists) return res.status(404).json({ message: "User not found" });
    const updated = await prisma.user.update({
      where: { id },
      data: { name, email, username, role },
      select: { id: true, name: true, email: true, username: true, role: true },
    });
    res.json({ message: "User updated", user: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const userExists = await prisma.user.findUnique({ where: { id } });
    if (!userExists) return res.status(404).json({ message: "User not found" });
    await prisma.user.delete({ where: { id } });
    res.json({ message: "User deleted" });
  } catch (error) {
    next(error);
  }
};