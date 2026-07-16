import { NextRequest, NextResponse } from "next/server";
import DeadTokenModel from "@/models/deadToken.model";

export const POST = async (req: NextRequest) => {
    try {
        const token = req.headers.get("authorization")?.split(" ")?.[1] || req.cookies.get("token")?.value;

        if (!token) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Token is required.",
                },
                { status: 400 },
            );
        }

        const deadToken = await DeadTokenModel.create({ token });

        if (!deadToken) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Failed to invalidate token.",
                },
                { status: 500 },
            );
        }
        return NextResponse.json(
            {
                success: true,
                message: "Token invalidated successfully.",
            },
            { status: 200 },
        ).cookies.set("token", "", { httpOnly: true, path: "/", expires: new Date(0), secure: process.env.NODE_ENV === "production", sameSite: "strict" });
    } catch (error) {
        console.error("Error during logout:", error);
        return NextResponse.json(
            {
                success: false,
                message: "An error occurred during logout.",
            },
            { status: 500 },
        );
    }
}