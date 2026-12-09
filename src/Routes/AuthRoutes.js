import { Router } from "express";
import { signin, signup, logout } from "../Controller/authController.js";

const AuthRouter = Router();

AuthRouter.post("/signup", signup);
AuthRouter.post("/signin", signin);
AuthRouter.post("/logout", logout);

export default AuthRouter;