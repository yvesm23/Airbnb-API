import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import listingsRoutes from "./routes/listings.routes";
import bookingsRoutes from "./routes/bookings.routes";
import uploadRoutes from "./routes/upload.routes"; // if exists
import { authenticate } from "./middlewares/auth.middleware";

dotenv.config();
console.log("ENV check:", {
  DATABASE_URL: process.env.DATABASE_URL ? "✅ loaded" : "❌ missing",
  JWT_SECRET: process.env.JWT_SECRET ? "✅ loaded" : "❌ missing",
  EMAIL_USER: process.env.EMAIL_USER ? "✅ loaded" : "❌ missing",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME ? "✅ loaded" : "❌ missing",
});

const app = express(); // must be declared before use

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/auth", authRoutes);
app.use("/users", authenticate, usersRoutes);
app.use("/listings", listingsRoutes);
app.use("/bookings", bookingsRoutes);
app.use("/users", uploadRoutes); // if upload routes are separate
app.use("/users", uploadRoutes); // if upload routes are separate
// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});