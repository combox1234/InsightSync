import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function mapUserProfile(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    preferences: user.preferences
  };
}

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: mapUserProfile(req.user)
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, role, preferences } = req.validated.body;

  const payload = {};
  if (name) payload.name = name;
  if (role) payload.role = role;
  if (preferences) payload.preferences = preferences;

  const updated = await User.findByIdAndUpdate(req.user._id, payload, {
    new: true,
    runValidators: true
  });

  res.json({
    success: true,
    message: "Profile updated",
    data: mapUserProfile(updated)
  });
});

