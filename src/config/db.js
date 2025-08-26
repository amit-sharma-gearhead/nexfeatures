const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    let mongoURI = process.env.DATABASE;

    if (mongoURI.includes("<PASSWORD>")) {
      mongoURI = mongoURI.replace("<PASSWORD>", process.env.DATABASE_PASSWORD);
    }

    const conn = await mongoose.connect(mongoURI, {});

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
