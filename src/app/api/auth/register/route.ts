import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/utils/database";
import { signJwt } from "@/utils/jwt";
import UserModel from "@/models/user.model";

export const POST = async (req: NextRequest) => {
	try {
		await connectToDatabase();

		const {username, email, password} = await req.json();


		// ---------------- Validation ----------------

		if (!username || !email || !password) {
			return NextResponse.json(
				{
					success: false,
					message: "All fields are required.",
				},
				{ status: 400 },
			);
		}

		if (password.length <= 8) {
			return NextResponse.json(
				{
					success: false,
					message: "Password must be at least 8 characters.",
				},
				{ status: 400 },
			);
		}

		// ---------------- Existing User ----------------

		const existingUser = await UserModel.findOne({
			$or: [{ email }, { username }],
		});

		if (existingUser) {
			return NextResponse.json(
				{
					success: false,
					message: existingUser.email === email ? "Email already exists." : "Username already exists.",
				},
				{ status: 409 },
			);
		}

		// ---------------- Create User ---------------- //

		const user = await UserModel.create({
			username,
			email,
			password,
		});

		// ---------------- Generate JWT ---------------- //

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

		// ---------------- Success Response ---------------- //
		return NextResponse.json(
			{
				success: true,
				message: "User registered successfully.",
				data: {
					id: user._id,
					username: user.username,
					email: user.email,
				},
				token,
			},
			{
				status: 201,
			},
		).cookies.set("token", token, { 
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
		});
	} catch (error) {
		console.error(error);

		return NextResponse.json(
			{
				success: false,
				message: `Internal Server Error: ${error instanceof Error ? error.message : "Unknown error"}`,
			},
			{
				status: 500,
			},
		);
	}
};
