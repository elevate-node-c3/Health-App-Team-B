import 'dotenv/config'; // Since we are not ConfigModule, we need to import dotenv/config to load environment variables from .env file
import { DataSource } from 'typeorm'; // Import the DataSource class from TypeORM to create a new data source instance

export const AppDataSource = new DataSource({
  type: 'postgres', // or your preferred database type
  url: process.env.DB_URL, // Use the environment variable for the database URL
  // entities: [__dirname + '/../**/*.entity{.ts,.js}'], // Adjust the path to your entities
  entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
  
  synchronize: false, // never true in a standalone script — avoid accidental schema changes outside Nest's lifecycle
});
