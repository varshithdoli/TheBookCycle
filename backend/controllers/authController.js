const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const users = require('../models/User');

/**
 * Register a new user (buyer or seller)
 * POST /api/auth/register
 */
async function register(req, res) {
    try {
        const { name, email, phone, password, role, address, paymentDetails } = req.body;

        // Validation
        if (!name || !email || !phone || !password) {
            return res.status(400).json({ error: 'Name, email, phone, and password are required.' });
        }

        if (role === 'seller' && !address) {
            return res.status(400).json({ error: 'Address is required for seller registration.' });
        }

        // Check duplicate email
        const existing = users.findOne(u => u.email.toLowerCase() === email.toLowerCase());
        if (existing) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = users.create({
            name,
            email: email.toLowerCase(),
            phone,
            password: hashedPassword,
            role: role || 'buyer',
            address: address || '',
            paymentDetails: paymentDetails || '',
            avatar: '',
            wishlist: [],
            savedBooks: [],
            isApproved: role === 'seller' ? false : true
        });

        // Generate JWT
        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Return user without password
        const { password: _, ...userWithoutPassword } = newUser;

        res.status(201).json({
            message: 'Registration successful!',
            user: userWithoutPassword,
            token
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Server error during registration.' });
    }
}

/**
 * Login user
 * POST /api/auth/login
 */
async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        // Find user
        const user = users.findOne(u => u.email.toLowerCase() === email.toLowerCase());
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Check if banned
        if (user.status === 'banned') {
            return res.status(403).json({ error: 'Your account has been suspended. Contact support.' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const { password: _, ...userWithoutPassword } = user;

        res.json({
            message: 'Login successful!',
            user: userWithoutPassword,
            token
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error during login.' });
    }
}

/**
 * Get current user profile
 * GET /api/auth/me
 */
function getProfile(req, res) {
    try {
        const user = users.getById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({ user: userWithoutPassword });
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Update user profile
 * PUT /api/auth/profile
 */
function updateProfile(req, res) {
    try {
        const { name, phone, address, avatar } = req.body;
        const updates = {};

        if (name) updates.name = name;
        if (phone) updates.phone = phone;
        if (address !== undefined) updates.address = address;
        if (avatar !== undefined) updates.avatar = avatar;

        const updated = users.update(req.user.id, updates);
        if (!updated) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const { password: _, ...userWithoutPassword } = updated;
        res.json({
            message: 'Profile updated successfully.',
            user: userWithoutPassword
        });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Change password
 * PUT /api/auth/change-password
 */
async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current and new password are required.' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'New password must be at least 6 characters.' });
        }

        const user = users.getById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Current password is incorrect.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        users.update(req.user.id, { password: hashedPassword });

        res.json({ message: 'Password changed successfully.' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Add/remove book from wishlist
 * POST /api/auth/wishlist/:bookId
 */
function toggleWishlist(req, res) {
    try {
        const { bookId } = req.params;
        const user = users.getById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        let wishlist = user.wishlist || [];
        const index = wishlist.indexOf(bookId);

        if (index > -1) {
            wishlist.splice(index, 1);
        } else {
            wishlist.push(bookId);
        }

        users.update(req.user.id, { wishlist });

        res.json({
            message: index > -1 ? 'Removed from wishlist.' : 'Added to wishlist.',
            wishlist
        });
    } catch (err) {
        console.error('Toggle wishlist error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
    toggleWishlist
};
