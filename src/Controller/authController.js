
import { signinSchema, signupSchema } from "../Types/type.js";
import jwt from "jsonwebtoken";
import { User } from "../db/User.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

const signup = async (req, res) => {
    const { data, success, error } =
        signupSchema.safeParse(req.body);

    if (!success) {
        return res.status(400).json({
            message: "Invalid details",
            errors: error.issues
        });
    }

    try {
        const existingUser = await User.findOne({
            email: data.email
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const passwordHash = await Bun.password.hash(data.password);

        const user = await User.create({
            name: data.name,
            email: data.email,
            passwordHash
        });

        return res.status(201).json({
            message: "Signup successful",
            user: user.toJSON()
        });

    } catch (error) {
        return res.status(500).json({
            message: "Signup failed"
        });
    }
};

const signin = async (req, res) => {
    const { data, success, error } =
        signinSchema.safeParse(req.body);

    if (!success) {
        return res.status(400).json({
            message: "Invalid details",
            errors: error.issues
        });
    }

    try {
        const user = await User.findOne({
            email: data.email
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await Bun.password.verify(
            data.password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, cookieOptions);

        return res.status(200).json({
            message: "Login successful",
            user: user.toJSON()
        });

    } catch (error) {
        return res.status(500).json({
            message: "Signin failed"
        });
    }
};

const logout = (req, res) => {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
        message: "Logout successful"
    });
};

export { signup, signin, logout };
