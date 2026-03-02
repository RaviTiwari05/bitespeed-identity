const express = require("express");
const sequelize = require("./config/database");
const identifyRoutes = require("./routes/identifyRoutes");
require("dotenv").config();

const app = express();
app.use(express.json());

app.use("/", identifyRoutes);

sequelize.authenticate()
  .then(() => {
    console.log("Database connected successfully");
    return sequelize.sync();
  })
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
  });