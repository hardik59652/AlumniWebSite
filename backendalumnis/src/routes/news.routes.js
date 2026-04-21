import express from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { verifyAdmin } from "../middleware/admin.middleware.js";
import { uploadNews } from "../middleware/upload.middleware.js";

import {
  createNews,
  getPublishedNews,
  getAllNews,
  publishNews,
  getSingleNews,    
  updateNews,       
  deleteNews        
} from "../controllers/news.controller.js";

const router = express.Router();


router.post(
  "/create",
  verifyJWT,
  verifyAdmin,
  uploadNews.single("image"),
  createNews
);

// Get all news (admin panel)
router.get(
  "/admin/all",
  verifyJWT,
  verifyAdmin,
  getAllNews
);

// Publish news
router.patch(
  "/publish/:id",
  verifyJWT,
  verifyAdmin,
  publishNews
);

// ✅ Get single news (for edit/view)
router.get(
  "/admin/:id",
  verifyJWT,
  verifyAdmin,
  getSingleNews
);

// ✅ Update news (auto draft after update)
router.put(
  "/admin/:id",
  verifyJWT,
  verifyAdmin,
  uploadNews.single("image"),
  updateNews
);

// ✅ Delete news
router.delete(
  "/admin/:id",
  verifyJWT,
  verifyAdmin,
  deleteNews
);


// ==============================
// PUBLIC ROUTES
// ==============================

// Get all published news
router.get("/published", getPublishedNews);

// (Optional) Public single news view
router.get("/published/:id", getSingleNews);


export default router;