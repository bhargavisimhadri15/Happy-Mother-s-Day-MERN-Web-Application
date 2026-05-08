import express from "express";
import Image from "../models/Image.js";
import adminAuth from "../middleware/authMiddleware.js";
import upload from "../config/upload.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

/* Public - Get all images */
router.get("/", async (req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });

    res.json(images);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch images",
      error: error.message,
    });
  }
});

/* Admin - Upload image */
router.post("/upload", adminAuth, upload.single("image"), async (req, res) => {
  try {
    const { title } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Image file is required",
      });
    }

    const newImage = await Image.create({
      title: title || req.file.originalname,
      imageUrl: req.file.path,
      publicId: req.file.filename,
    });

    res.status(201).json({
      message: "Image uploaded successfully",
      image: newImage,
    });
  } catch (error) {
    res.status(500).json({
      message: "Upload failed",
      error: error.message,
    });
  }
});

/* Admin - Update title/favorite */
router.put("/:id", adminAuth, async (req, res) => {
  try {
    const { title, favorite } = req.body;

    const updatedImage = await Image.findByIdAndUpdate(
      req.params.id,
      {
        title,
        favorite,
      },
      { new: true }
    );

    if (!updatedImage) {
      return res.status(404).json({
        message: "Image not found",
      });
    }

    res.json({
      message: "Image updated successfully",
      image: updatedImage,
    });
  } catch (error) {
    res.status(500).json({
      message: "Update failed",
      error: error.message,
    });
  }
});

/* Admin - Replace image */
router.put(
  "/replace/:id",
  adminAuth,
  upload.single("image"),
  async (req, res) => {
    try {
      const oldImage = await Image.findById(req.params.id);

      if (!oldImage) {
        return res.status(404).json({
          message: "Image not found",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "New image file is required",
        });
      }

      await cloudinary.uploader.destroy(oldImage.publicId);

      oldImage.imageUrl = req.file.path;
      oldImage.publicId = req.file.filename;
      oldImage.title = req.body.title || oldImage.title;

      await oldImage.save();

      res.json({
        message: "Image replaced successfully",
        image: oldImage,
      });
    } catch (error) {
      res.status(500).json({
        message: "Replace failed",
        error: error.message,
      });
    }
  }
);

/* Admin - Delete image */
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);

    if (!image) {
      return res.status(404).json({
        message: "Image not found",
      });
    }

    await cloudinary.uploader.destroy(image.publicId);

    await Image.findByIdAndDelete(req.params.id);

    res.json({
      message: "Image deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Delete failed",
      error: error.message,
    });
  }
});

/* Admin - Clear all images */
router.delete("/", adminAuth, async (req, res) => {
  try {
    const images = await Image.find();

    for (const image of images) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    await Image.deleteMany();

    res.json({
      message: "All images deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Clear all failed",
      error: error.message,
    });
  }
});

export default router;