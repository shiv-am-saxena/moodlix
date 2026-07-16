import { Schema, model, models, InferSchemaType, HydratedDocument } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
	{
		username: {
			type: String,
			required: true,
			unique: true,
			trim: true,
			minlength: 3,
			maxlength: 30,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		password: {
			type: String,
			required: true,
			minlength: 8,
			select: false, // Hide password by default
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
);

userSchema.pre("save", async function () {
    // Hash the password before saving the user document
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 12);
    }
});
userSchema.methods.comparePassword = async function (candidatePassword: string) {
	return bcrypt.compare(candidatePassword, this.password);
};
userSchema.post("save", function (doc) {
    console.log(`User ${doc.username} has been saved to the database.`);
});
export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<User>;

const UserModel = models.User || model<User>("User", userSchema);

export default UserModel;
