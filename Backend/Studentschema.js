import mongoose from "mongoose";

// 1. Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/CollegeDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));


// 2. Create Schema
const collegeSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["student", "faculty"],
        required: true
    }

});


// 3. Create Model
const College = mongoose.model("College", collegeSchema);


// 4. Perform CRUD Operations
async function performCRUD() {

    try {

        // CREATE - Add a new record
        const newCollege = await College.create({
            name: "Jais",
            age: 20,
            email: "jais@gmail.com",
            role: "student"
        });

        console.log("Student Created:");
        console.log(newCollege);


        // FIND - Get all records
        const allStudents = await College.find();

        console.log("All Students:");
        console.log(allStudents);


        // FINDONE - Find one record
        const oneStudent = await College.findOne({
            name: "Jais"
        });

        console.log("One Student:");
        console.log(oneStudent);


        // FINDBYID - Find record using ID
        const studentById = await College.findById(newCollege._id);

        console.log("Student By ID:");
        console.log(studentById);


        // UPDATE - Update a record
        const updatedStudent = await College.updateOne(
            { name: "Jais" },
            { $set: { age: 21 } }
        );

        console.log("Student Updated:");
        console.log(updatedStudent);


        // DELETE - Delete a record
        const deletedStudent = await College.deleteOne({
            name: "Jais"
        });

        console.log("Student Deleted:");
        console.log(deletedStudent);

    }

    catch (error) {
        console.log(error);
    }

    finally {
        await mongoose.disconnect();
    }
}


// 5. Run the function after DB connection
mongoose.connection.once("open", performCRUD);