
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const logger = require("./Middleware/logger");
const Checkrole = require("./Middleware/Checkrole");
require("dotenv").config();

const UserRoutes = require("./Routes/UserRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("User Management Backend is running");
});

// User routes
app.use("/api/users", UserRoutes);

// Connect MongoDB and start server
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });
app.use(express.json());

const middleware = (req, res, next) => {
    console.log("URL method",req.url);
    console.log("Method",req.originalUrl);
    next();
}
app.use(middleware);