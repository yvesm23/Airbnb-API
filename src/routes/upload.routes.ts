import { Router } from "express";
import { uploadListingPhotos, deleteListingPhoto } from "../controllers/upload.controller";
import { authenticate } from "../middlewares/auth.middleware";
import upload from "../config/multer";

const router = Router();

router.post("/listings/:id/photos", authenticate, upload.array("photos"), uploadListingPhotos);
router.delete("/listings/:id/photos/:photoId", authenticate, deleteListingPhoto);

export default router;    