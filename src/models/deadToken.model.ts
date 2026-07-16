import { Schema, model, models, InferSchemaType, HydratedDocument } from "mongoose";

const deadTokenSchema = new Schema(
	{
		token: {
			type: String,
			required: true,
			unique: true,
			expires: 60 * 60 * 24 * 7,
		},
	},
	{
		timestamps: true,
		versionKey: false,
	},
);
export type DeadToken = InferSchemaType<typeof deadTokenSchema>;
export type DeadTokenDocument = HydratedDocument<DeadToken>;

const DeadTokenModel = models.DeadToken || model<DeadToken>("DeadToken", deadTokenSchema);

export default DeadTokenModel;
