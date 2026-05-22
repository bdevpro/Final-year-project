import express, { Express } from "express";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import dbConfig from "./src/start/db.config";
import routes from "./src/start/routes";

// Creates express app
const app: Express = express();

// Initialize database
dbConfig();

// Setup routes
routes(app);

// Running port
const PORT = process.env.PORT || 9005;
app.listen(PORT, () => console.log(`App listening on port ${PORT}...`));
