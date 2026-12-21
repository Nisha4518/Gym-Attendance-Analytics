const mongoose = require("mongoose");

const connectDB = async () => {
  try {

    console.log("MongoDB URI loaded:", !!process.env.MONGO_URI);
console.log("MongoDB username:", process.env.MONGO_URI?.split("@")[0].split("//")[1]);

await mongoose.connect(process.env.MONGO_URI);
   

    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;