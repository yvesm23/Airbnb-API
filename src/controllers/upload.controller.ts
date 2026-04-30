import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";
import { uploadToCloudinary, deleteFromCloudinary } from "../config/cloudinary";

export const uploadAvatar = async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (req.userId !== id) {
      return res.status(403).json({ error: "You can only change your own avatar" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Delete old avatar if exists
    if (user.avatarPublicId) {
      await deleteFromCloudinary(user.avatarPublicId);
    }

    const { url, publicId } = await uploadToCloudinary(req.file.buffer, "airbnb/avatars");

    const updated = await prisma.user.update({
      where: { id },
      data: { avatar: url, avatarPublicId: publicId },
      select: { id: true, name: true, email: true, avatar: true },
    });

    res.json({ message: "Avatar uploaded", user: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Upload failed" });
  }
};

export const deleteAvatar = async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (req.userId !== id) {
      return res.status(403).json({ error: "You can only delete your own avatar" });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ error: "User not found" });
    if (!user.avatarPublicId) {
      return res.status(400).json({ error: "No avatar to delete" });
    }

    await deleteFromCloudinary(user.avatarPublicId);
    await prisma.user.update({
      where: { id },
      data: { avatar: null, avatarPublicId: null },
    });

    res.json({ message: "Avatar deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Deletion failed" });
  }
};

export const uploadListingPhotos=async(req:AuthRequest,res:Response)=>{

  try{
  const id= parseInt(req.params["id"] as string);
    const listing=await prisma.listing.findUnique({where:{id}})
    if(!listing){
        return res.status(404).json("Listing not found")
    }
    if(listing.hostId!==req.userId){
        return res.status(403).json('User should be host of the listing to upload photos')
    }
    const countPhoto=await prisma.listingPhoto.count({where:{listingId:id}})
    if(countPhoto>=5){
        return res.status(400).json({message:'Maximum of photos allowed per listing'})
    }
  
    const files=req.files as Express.Multer.File[];
      if(!files || files.length===0){
return res.status(400).json({message:'no file uploaded'})
    };
//calculate slots and limit files
    const remainingSlots=5-countPhoto;
    const filesToUpload=files.slice(0,remainingSlots);
//process uploads concurrently
const uploadPromises=filesToUpload.map(async(file)=>{
    const {url,publicId}=await uploadToCloudinary(file.buffer,"airbnb/listings");
    return prisma.listingPhoto.create({
data:{
    url,
    publicId,
    listingId:id
}
    });
});
await Promise.all(uploadPromises);

// return uploaded listing with photos

const uploadedListing=await prisma.listing.findUnique({
    where:{id},
    include:{
        photos:true
    }
});
res.json({message: `Successfully uploaded ${filesToUpload.length} photos`,listing:uploadedListing})
  }
  catch(error){
    console.error(error);
    res.status(500).json({ error: "Upload failed" });
  }
}

export const deleteListingPhoto = async (req: AuthRequest, res: Response) => {
  try {
    const listingId = parseInt(req.params.id);
    const photoId = parseInt(req.params.photoId);

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (listing.hostId !== req.userId) {
      return res.status(403).json({ error: "You can only delete photos from your own listings" });
    }

    const photo = await prisma.listingPhoto.findUnique({ where: { id: photoId } });
    if (!photo) return res.status(404).json({ error: "Photo not found" });
    if (photo.listingId !== listingId) {
      return res.status(403).json({ error: "Photo does not belong to this listing" });
    }

    await deleteFromCloudinary(photo.publicId);
    await prisma.listingPhoto.delete({ where: { id: photoId } });

    res.json({ message: "Photo deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Deletion failed" });
  }
};