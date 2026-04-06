import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user-model.js";

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign({
    id: user._id,
    name: user.name,
    email: user.email
  }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export const registerUser = async (req, res) => {
  try {
    console.log('📝 Signup request received:', { 
      name: req.body.name, 
      email: req.body.email,
      hasPassword: !!req.body.password 
    });

    const { name, email, password } = req.body;

    // ✅ Validate all required fields
    if (!name || !email || !password) {
      console.warn('⚠️ Missing required fields');
      return res.status(400).json({ 
        success: false, 
        message: "Please provide all required fields (name, email, password)" 
      });
    }

    // ✅ Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.warn('⚠️ Invalid email format:', email);
      return res.status(400).json({ 
        success: false, 
        message: "Invalid email format" 
      });
    }

    // ✅ Password strength check
    if (password.length < 6) {
      console.warn('⚠️ Password too short:', password.length);
      return res.status(400).json({ 
        success: false, 
        message: "Password must be at least 6 characters long" 
      });
    }

    // ✅ Check if user already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      console.warn('⚠️ User already exists:', email);
      return res.status(400).json({ 
        success: false, 
        message: "User with this email already exists. Please login instead." 
      });
    }

    // ✅ Hash password with salt
    console.log('🔐 Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // ✅ Create new user
    console.log('👤 Creating new user:', email);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    // ✅ Generate token
    const token = generateToken(user);
    console.log('✅ User registered successfully:', user.email);

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: token,
      },
      message: "User registered successfully"
    });
  } catch (error) {
    console.error('❌ Signup error:', error);
    res.status(500).json({ 
      success: false, 
      message: `Server error: ${error.message}` 
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    console.log('📝 Login request received:', { 
      email: req.body.email, 
      hasPassword: !!req.body.password 
    });

    const { email, password } = req.body;

    // ✅ Validate inputs
    if (!email || !password) {
      console.warn('⚠️ Missing email or password');
      return res.status(400).json({ 
        success: false, 
        message: "Email and password are required" 
      });
    }

    const loginId = String(email).trim();
    console.log('🔍 Searching for user with login ID:', loginId);

    // ✅ Determine if input is email or username
    const isEmail = loginId.includes('@');
    const query = isEmail
      ? { email: loginId.toLowerCase() }
      : { name: loginId };

    console.log('🔎 Query:', query);

    const user = await User.findOne(query);
    console.log('👤 User found:', user ? `${user.name} (${user.email})` : 'Not found');

    // ✅ Check if user exists AND password matches
    if (!user) {
      console.warn('⚠️ User not found with query:', query);
      return res.status(401).json({ 
        success: false, 
        message: "Invalid email/username or password" 
      });
    }

    // ✅ Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('🔐 Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.warn('⚠️ Password mismatch for user:', user.email);
      return res.status(401).json({ 
        success: false, 
        message: "Invalid email/username or password" 
      });
    }

    // ✅ Generate token and respond
    const token = generateToken(user);
    console.log('✅ Login successful for user:', user.email);

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: token,
      },
      message: "Login successful"
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: `Server error: ${error.message}` 
    });
  }
};