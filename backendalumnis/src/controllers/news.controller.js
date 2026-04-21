import { News } from "../models/news.model.js";
import { asyncHandler } from "../utils/asynchandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";


import mongoose from "mongoose";

export const createNews = asyncHandler(async (req, res) => {
console.log(req.body)
  const { title, description, category, publish } = req.body;

  if (!title || !description) {
    throw new apiError(400, "Title and content are required");
  }
  const image = req.file ? `uploads/news/${req.file.filename}` : null;

  const news = await News.create({
    title,
    description,
    category,
    isPublished: publish === true,
    publishedAt: publish === true ? new Date() : null,
    image
  });

  return res
    .status(201)
    .json(new apiResponse(201, news, "News created successfully"));
});



export const getPublishedNews = asyncHandler(async (req, res) => {

  const news = await News
    .find({ isPublished: true })
    .sort({ publishedAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, news, "Published news fetched"));
});



export const getAllNews = asyncHandler(async (req, res) => {

  const news = await News.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, news, "All news fetched"));
});



export const publishNews = asyncHandler(async (req, res) => {

  const { id } = req.params;

  const news = await News.findById(id);

  if (!news) {
    throw new apiError(404, "News not found");
  }

  news.isPublished = true;
  news.publishedAt = new Date();

  await news.save();

  return res
    .status(200)
    .json(new apiResponse(200, news, "News published successfully"));
});
export const getSingleNews = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new apiError(400, "Invalid news ID");
  }

  const news = await News.findById(id);

  if (!news) {
    throw new apiError(404, "News not found");
  }

  return res.status(200).json(
    new apiResponse(200, news, "News fetched successfully")
  );
});
import fs from "fs";

export const updateNews = asyncHandler(async (req, res) => {

  const { id } = req.params;

  const news = await News.findById(id);

  if (!news) {
    throw new apiError(404, "News not found");
  }

  const { title, description, category } = req.body;

  // update fields if provided
  if (title) news.title = title;
  if (description) news.description = description;
  if (category) news.category = category;

  // handle image update
  if (req.file) {

    // delete old image
    if (news.image) {
      fs.unlink(news.image, (err) => {
        if (err) console.log("Error deleting old image:", err.message);
      });
    }

    news.image = `uploads/news/${req.file.filename}`;
  }

  // 🔥 IMPORTANT: After update → draft again
  news.isPublished = false;
  news.publishedAt = null;

  await news.save();

  return res.status(200).json(
    new apiResponse(200, news, "News updated and saved as draft")
  );
});
export const deleteNews = asyncHandler(async (req, res) => {

  const { id } = req.params;

  const news = await News.findById(id);

  if (!news) {
    throw new apiError(404, "News not found");
  }

  // delete image if exists
  if (news.image) {
    fs.unlink(news.image, (err) => {
      if (err) {
        console.log("Error deleting image:", err.message);
      }
    });
  }

  await news.deleteOne();

  return res.status(200).json(
    new apiResponse(200, null, "News deleted successfully")
  );
});