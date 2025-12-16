import { Router } from "express";
import { AuthController } from "./controllers/AuthController";
import { VehicleController } from "./controllers/VehicleController";
import { ParkingSpotController } from "./controllers/ParkingSpotController";
import { VehicleSpotController } from "./controllers/VehicleSpotController";
import { ensureAuthenticated } from "./middlewares/ensureAuthenticated";

const router = Router();

const authController = new AuthController();
const vehicleController = new VehicleController();
const parkingSpotController = new ParkingSpotController();
const vehicleSpotController = new VehicleSpotController();

router.get("/teste", (req, res) => {
  return res.json({ message: "Teste ok!" });
});

// Auth
router.post("/auth/register", (req, res) => authController.register(req, res));
router.post("/auth/login", (req, res) => authController.login(req, res));

// Protected routes
router.use(ensureAuthenticated);

// Vehicles
router.post("/vehicles", (req, res) => vehicleController.create(req, res));
router.get("/vehicles", (req, res) => vehicleController.list(req, res));
router.put("/vehicles/:id", (req, res) => vehicleController.update(req, res));
router.delete("/vehicles/:id", (req, res) =>
  vehicleController.remove(req, res)
);

// Parking spots
router.post("/spots", (req, res) => parkingSpotController.create(req, res));
router.get("/spots", (req, res) => parkingSpotController.list(req, res));
router.put("/spots/:id", (req, res) => parkingSpotController.update(req, res));

// Vehicle/Spot assignments
router.post("/assignments", (req, res) =>
  vehicleSpotController.assign(req, res)
);
router.get("/assignments", (req, res) => vehicleSpotController.list(req, res));
router.delete("/assignments/:id", (req, res) =>
  vehicleSpotController.release(req, res)
);
router.get("/assignments/summary", (req, res) =>
  vehicleSpotController.summary(req, res)
);

export { router };
