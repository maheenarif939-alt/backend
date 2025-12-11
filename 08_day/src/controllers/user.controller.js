import User from "../models/user.model.js"
import bcrypt from "bcryptjs";
import storeCookies from "../utils/storeCookies.js"
import asyncHandler from "../utils/asynchandler.js";
import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";


const registerUser = async (req, res) => {
    console.log(req.body);

    const { name, email, password, role } = req.body


    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Credentials are required"
        })

    }
    try {
        const existinguser = await User.findOne({ email })
        if (existinguser) {
            return res.status(400).json({
                success: false,
                message: "user already exist"
            })
        }
        const user = await User.create({
            name, email, password, role
        })
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "user do not created"
            })
        }

        return res.status(201).json({
            success: true,
            message: "user Createde Successfully",
            user
        })




    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
        throw new ApiError(400, "Email and Password are required");
    }

    const user = await User.findOne({
        email
    })
    if (!user) {
        throw new ApiError(400, "User not LoggedIn");
    }


    const isMatched = bcrypt.compare(password, user.password)
    if (!isMatched) {
        throw new ApiError(400, "Password is incorrect");
    }

    const payload = {
        userId: user._id,
        role: user.role
    }

    console.log("I am here to check ");



    // token storage

    storeCookies(res, payload)


    const response = new ApiResponse(200, { user }, "Logged in Successfully");

    return res.status(200).json(response);


})


const logout = (req, res) => {

    console.log("Logout route accessed", req);

    try {
        // Clear the token cookie
        res.clearCookie("jwt", {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({
            success: false,
            message: "Error during logout",
        });
    }
}

const getMe = async (req, res) => {
    console.log(req);

    const userId = req.user.userId
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized , please login"
        })
    }
    try {
        const user = await User.findById(userId).select("-password")
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }
        return res.status(200).json({
            success: true,
            user
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


export { registerUser, login, logout, getMe }