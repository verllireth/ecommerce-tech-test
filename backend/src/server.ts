import "reflect-metadata";
import "dotenv/config";

import app from "./app";
import { sequelize } from "./config/database";

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    await sequelize.authenticate();

    console.log("Conexión a MySQL exitosa");

    await sequelize.sync();

    console.log("Tablas sincronizadas");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error conectando a la base de datos:", error);
  }
}

startServer();