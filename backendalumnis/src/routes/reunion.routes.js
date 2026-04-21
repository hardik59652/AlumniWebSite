import express from "express";
import { createReunion, getReunion,getSingleReunion,deleteReunion,updateReunion, } from "../controllers/reunion.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { verifyAdmin } from "../middleware/admin.middleware.js";
import { uploadReunion } from "../middleware/upload.middleware.js";
const router = express.Router();

router.post("/create",uploadReunion.single("bannerImage"),createReunion);
router.get("/",getReunion);
router.get("/admin/:id", verifyJWT, verifyAdmin, getSingleReunion);

router.put(
  "/admin/:id",
  verifyJWT,
  verifyAdmin,
  uploadReunion.single("bannerImage"),
  updateReunion
);

router.delete("/admin/:id", verifyJWT, verifyAdmin, deleteReunion);
export default router;