import { Elysia } from "elysia";
import "dotenv/config";
import client from "./db";
import { loginRoutes } from "./login";
import { registerRoutes } from "./register";
import { userRoutes } from "./user";
import { healthDashboardRoutes } from "./health/health_dashboard";
import { appointmentRoutes } from "./health/appoint"; 
import { appointmentAdminRoutes } from "./health/appoint_admin";
import { inventoryRoutes } from "./health/supplies_admin";
import { healthRecordsRoutes } from "./health/health_records";
import { requestDocumentRoutes } from "./Resident/request_documents";
import { secretaryRoutes } from "./secretary/secretary_dasboard";
import { documentRequestRoutes } from "./secretary/document_request";
import { treasurerDashboard } from "./treasurer/treasurer_dashboard";
import { destributionRoutes } from "./treasurer/destribution";
import { kagawadDashboard } from "./kagawad/kagawadDashboard";

// Use Render's dynamic port, fallback to 3000 locally
const port = Number(process.env.PORT) || 3000;

const app = new Elysia()
  .use(loginRoutes)
  .use(registerRoutes)
  .use(healthDashboardRoutes)
  .use(appointmentRoutes)
  .use(appointmentAdminRoutes)
  .use(inventoryRoutes)
  .use(healthRecordsRoutes)
  .use(userRoutes)
  .use(requestDocumentRoutes)
  .use(secretaryRoutes)
  .use(documentRequestRoutes)
  .use(treasurerDashboard)
  .use(destributionRoutes)
  .use(kagawadDashboard)

  // Root endpoint
  .get("/", () => "Hello from Elysia!")

// Start server
app.listen(port);
console.log(`🦊 Elysia server is running on port ${port}`);
