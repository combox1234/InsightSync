import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";
import { seedUserData } from "../utils/seedUserData.js";

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    preferences: user.preferences
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validated.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "Email already in use");
  }

  const user = await User.create({ name, email, password });
  await seedUserData(user._id);

  const token = signToken(user._id.toString());

  res.status(201).json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user)
    }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials");
  }

  await seedUserData(user._id);

  const token = signToken(user._id.toString());
  const safeUser = sanitizeUser(user);

  res.json({
    success: true,
    data: {
      token,
      user: safeUser
    }
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: sanitizeUser(req.user)
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully"
  });
});

