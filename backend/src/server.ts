import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDatabase } from "./shared/database/connection";
import { setupAssociations } from "./shared/database/associations";
import sequelize from "./shared/database/connection";

const PORT = process.env.PORT || 9005;

const startServer = async () => {
    try {
        // Connect to database
        await connectDatabase();

        // Setup model associations
        setupAssociations();
        console.log("✅ Model associations established");

        // Sync database (only in development)
        // Note: Using alter: false to prevent modifying existing tables
        if (process.env.NODE_ENV === "development") {
            await sequelize.sync({ alter: false });
            console.log("✅ Database synchronized");
        }

        // Start server
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(
                `📍 Environment: ${process.env.NODE_ENV || "development"}`
            );
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();
