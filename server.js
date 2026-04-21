const express = require('express');
const mongoose = require('mongoose');

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// ==========================================
// 1. DATABASE CONNECTION
// ==========================================
// Replace the string below with your actual MongoDB connection string if using Atlas
const MONGO_URI = 'mongodb+srv://AndrewRRB:LabUdemyPass@cluster0.zklreqj.mongodb.net/?appName=Cluster0';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// ==========================================
// 2. MONGOOSE SCHEMA & MODEL (The "Courses" Schema)
// ==========================================
const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    instructorName: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['Web Development', 'Marketing', 'Data Science', 'Design', 'Business', 'Other'],
        default: 'Other'
    },
    enrolledStudents: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create the Model
const Course = mongoose.model('Course', courseSchema);

// ==========================================
// 3. EXPRESS ROUTER (Controller Logic)
// ==========================================
const router = express.Router();

// @route   POST /api/courses
// @desc    Create a new course
router.post('/', async (req, res) => {
    try {
        const { title, description, instructorName, price, category } = req.body;
        
        const newCourse = new Course({
            title,
            description,
            instructorName,
            price,
            category
        });

        const savedCourse = await newCourse.save();
        res.status(201).json(savedCourse);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/courses
// @desc    Get all courses (with optional category filter)
router.get('/', async (req, res) => {
    try {
        const { category } = req.query;
        let query = {};
        
        // If query param ?category=Marketing is present, filter by it
        if (category) {
            query.category = category;
        }

        const courses = await Course.find(query).sort({ createdAt: -1 });
        res.status(200).json({
            count: courses.length,
            data: courses
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   GET /api/courses/:id
// @desc    Get a single course by ID
router.get('/:id', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json(course);
    } catch (err) {
        res.status(500).json({ error: 'Invalid Object ID or Server Error' });
    }
});

// @route   PUT /api/courses/:id
// @desc    Update a course
router.put('/:id', async (req, res) => {
    try {
        const updatedCourse = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true } // Return the updated doc & run schema validation
        );

        if (!updatedCourse) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json(updatedCourse);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   DELETE /api/courses/:id
// @desc    Delete a course
router.delete('/:id', async (req, res) => {
    try {
        const deletedCourse = await Course.findByIdAndDelete(req.params.id);
        if (!deletedCourse) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json({ message: 'Course deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   POST /api/courses/:id/enroll
// @desc    Increment enrolled students count (Custom Action)
router.post('/:id/enroll', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        course.enrolledStudents += 1;
        await course.save();

        res.status(200).json({ 
            message: 'Student enrolled successfully', 
            currentEnrollment: course.enrolledStudents 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 4. SERVER CONFIGURATION
// ==========================================

// Mount the router
app.use('/api/courses', router);

// Root Endpoint
app.get('/', (req, res) => {
    res.send('Udemy Clone API is running...');
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});