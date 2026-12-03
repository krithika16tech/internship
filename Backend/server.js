import express from "express";
import cors from "cors";
import helmet from "helmet";

const app = express();
const port = 5000;

// Middleware
app.use(express.json());

app.use(cors({
    origin: "http://localhost:3000"
}));

app.use(helmet());

// Temporary student data (no database)
let students = [
    { id: 1, name: "Krithika", department: "AI&DS", age: 18 },
    { id: 2, name: "Priya", department: "CSE", age: 19 },
    { id: 3, name: "Kavya", department: "IT", age: 18 }
];

// Home route
app.get("/", (req, res) => {
    res.send("Student Management System API is running");
});

// 1. GET - Get all students
app.get("/students", (req, res) => {
    res.status(200).json(students);
});

// 2. GET - Get student by ID
app.get("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find((s) => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.status(200).json(student);
});

// 3. POST - Add a new student
app.post("/students", (req, res) => {
    const { name, department, age } = req.body;

    // Validate input
    if (!name || !department || age === undefined) {
        return res.status(400).json({
            message: "Name, department and age are required"
        });
    }

    // Generate new ID
    const newId = students.length > 0
        ? Math.max(...students.map((s) => s.id)) + 1
        : 1;

    const newStudent = {
        id: newId,
        name,
        department,
        age: Number(age)
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

// 4. PUT - Update a student
app.put("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find((s) => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const { name, department, age } = req.body;

    if (name !== undefined) student.name = name;
    if (department !== undefined) student.department = department;
    if (age !== undefined) student.age = Number(age);

    res.status(200).json({
        message: "Student updated successfully",
        student
    });
});

// 5. DELETE - Delete a student
app.delete("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find((s) => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    students = students.filter((s) => s.id !== id);

    res.status(200).json({
        message: "Student deleted successfully",
        student
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});