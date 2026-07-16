import { NextRequest, NextResponse } from "next/server";
import UserModel from "@/models/user.model";
import { connectToDatabase } from "@/utils/database";
import { signJwt } from "@/utils/jwt";

export const POST = async (req: NextRequest) => {
    try {
        await connectToDatabase();

        const { identifier, password } = await req.json();

        if (!identifier || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "All fields are required.",
                },
                { status: 400 },
            );
        }

        const user = await UserModel.findOne({
            $or: [{ email: identifier }, { username: identifier }],
        });

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid credentials.",
                },
                { status: 401 },
            );
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid credentials.",
                },
                { status: 401 },
            );
        }

        const token = signJwt({ id: user._id }, { expiresIn: "24h" });

        if(!token) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Failed to generate token.",
                },
                { status: 500 },
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Login successful.",
                token,
            },
            { status: 200 },
        ).cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });
    } catch (error) {
        console.error("Error during login:", error);
        return NextResponse.json(
            {
                success: false,
                message: "An error occurred during login.",
            },
            { status: 500 },
        );
    }
};