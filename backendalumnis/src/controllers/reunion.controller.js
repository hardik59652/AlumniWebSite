import { Reunion } from "../models/reunion.model.js";
import { asyncHandler } from "../utils/asynchandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { apiError } from "../utils/apiError.js";
import mongoose from "mongoose";
export const createReunion = asyncHandler(async (req, res) => {

  const { title, description, date, location, highlights } = req.body;

  const reunion = await Reunion.create({
    title,
    description,
    date,
    location,
    highlights: highlights ? JSON.parse(highlights) : [],
    bannerImage: req.file?.path
  });

  res.status(201).json(
    new apiResponse(201, reunion, "Reunion created")
  );

});

export const getReunion = asyncHandler(async (req, res) => {

  const reunion = await Reunion.findOne().sort({ createdAt: -1 });

  if (!reunion) {
    throw new apiError(404, "Reunion not found");
  }

  res.status(200).json(
    new apiResponse(200, reunion, "Reunion fetched")
  );

});
export const getSingleReunion = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new apiError(400, "Invalid reunion ID");
  }

  const reunion = await Reunion.findById(id);

  if (!reunion) {
    throw new apiError(404, "Reunion not found");
  }

  return res.status(200).json(
    new apiResponse(200, reunion, "Reunion fetched successfully")
  );
});
import fs from "fs";

export const updateReunion = asyncHandler(async (req, res) => {

  const { id } = req.params;

  const reunion = await Reunion.findById(id);

  if (!reunion) {
    throw new apiError(404, "Reunion not found");
  }

  const { title, description, date, location, highlights } = req.body;

  if (title) reunion.title = title;
  if (description) reunion.description = description;
  if (date) reunion.date = date;
  if (location) reunion.location = location;

  // parse highlights if provided
  if (highlights) {
    reunion.highlights = JSON.parse(highlights);
  }

  // update banner image
  if (req.file) {

    if (reunion.bannerImage) {
      fs.unlink(reunion.bannerImage, (err) => {
        if (err) console.log("Error deleting old banner:", err.message);
      });
    }

    reunion.bannerImage = req.file.path;
  }

  await reunion.save();

  return res.status(200).json(
    new apiResponse(200, reunion, "Reunion updated successfully")
  );
});
export const deleteReunion = asyncHandler(async (req, res) => {

  const { id } = req.params;

  const reunion = await Reunion.findById(id);

  if (!reunion) {
    throw new apiError(404, "Reunion not found");
  }

  // delete banner image
  if (reunion.bannerImage) {
    fs.unlink(reunion.bannerImage, (err) => {
      if (err) console.log("Error deleting banner:", err.message);
    });
  }

  await reunion.deleteOne();

  return res.status(200).json(
    new apiResponse(200, null, "Reunion deleted successfully")
  );
});