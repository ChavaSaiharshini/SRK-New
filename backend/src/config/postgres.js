const { Pool } = require("pg");

const postgresPool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || "srk_solar_sql",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD,
});

postgresPool.on("error", (error) => {
  console.error("Unexpected PostgreSQL connection error:", error.message);
});

const testPostgresConnection = async () => {
  try {
    const result = await postgresPool.query("SELECT NOW() AS current_time");

    console.log("PostgreSQL connected successfully!");
    console.log("PostgreSQL time:", result.rows[0].current_time);

    return true;
  } catch (error) {
    console.error("PostgreSQL connection failed:", error.message);
    throw error;
  }
};

module.exports = {
  postgresPool,
  testPostgresConnection,
};