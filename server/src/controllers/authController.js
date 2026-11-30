import { registerUser, loginUser } from '../services/authService.js';
import { validateLoginInput, validateRegisterInput } from '../utils/validation.js';

export async function register(req, res, next) {
  try {
    const validated = validateRegisterInput(req.body || {});
    const result = await registerUser(validated);
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const validated = validateLoginInput(req.body || {});
    const result = await loginUser(validated);
    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res) {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export async function getCurrentUser(req, res) {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
}
