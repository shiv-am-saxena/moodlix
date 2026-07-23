"use client";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import type { MoodKey } from "@/store/playlistSlice";

interface InitParams {
	landmarkerRef: React.RefObject<FaceLandmarker | null>;
	videoRef: React.RefObject<HTMLVideoElement | null>;
	streamRef: React.RefObject<MediaStream | null>;
	cancelled: boolean;
}

export const init = async ({ landmarkerRef, videoRef, streamRef, cancelled }: InitParams) => {
	try {
		const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm");

		if (cancelled) return;

		const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
			baseOptions: {
				modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
				delegate: "GPU",
			},
			runningMode: "VIDEO",
			outputFaceBlendshapes: true,
			numFaces: 1,
			minFaceDetectionConfidence: 0.5,
			minFacePresenceConfidence: 0.5,
			minTrackingConfidence: 0.5,
		});
		if (cancelled) {
			faceLandmarker.close();
			return;
		}

		landmarkerRef.current = faceLandmarker;

		const stream = await navigator.mediaDevices.getUserMedia({
			video: {
				facingMode: "user",
			},
		});

		if (cancelled) {
			stream.getTracks().forEach((track) => track.stop());
			return;
		}

		streamRef.current = stream;

		const video = videoRef.current;

		if (!video) return;

		video.srcObject = stream;

		await new Promise<void>((resolve) => {
			video.onloadedmetadata = () => resolve();
		});

		await video.play();
	} catch (error) {
		console.error(error);
	}
};

interface DetectExpressionParams {
	videoRef: React.RefObject<HTMLVideoElement | null>;
	landmarkerRef: React.RefObject<FaceLandmarker | null>;
	scores: React.RefObject<Map<string, number>>;
}

export const detectExpression = ({ videoRef, landmarkerRef, scores }: DetectExpressionParams) => {
	const video = videoRef.current;
	const landmarker = landmarkerRef.current;

	if (!video || !landmarker) return null;

	const results = landmarker.detectForVideo(video, video.currentTime * 1000);

	if (!results.faceBlendshapes?.length) {
		return "No face detected";
	}

	scores.current.clear();

	for (const shape of results.faceBlendshapes[0].categories) {
		scores.current.set(shape.categoryName, shape.score);
	}

	const smile = ((scores.current.get("mouthSmileLeft") ?? 0) + (scores.current.get("mouthSmileRight") ?? 0)) / 2;

	const frown = ((scores.current.get("mouthFrownLeft") ?? 0) + (scores.current.get("mouthFrownRight") ?? 0)) / 2;

	const pucker = scores.current.get("mouthPucker") ?? 0;
	const browDown = ((scores.current.get("browDownLeft") ?? 0) + (scores.current.get("browDownRight") ?? 0)) / 2;
	let exp = "😐 Neutral";

	// 😘 Kiss / Pout
	if (pucker > 0.5) {
		exp = "😘 Romantic";
	}
	// 😠 Angry
	else if (browDown > 0.35) {
		exp = "😠 Angry";
	}
	// 😄 Happy
	else if (smile > 0.45) {
		exp = "😄 Happy";
	}
	// 😢 Sad
	else if (frown > 0.00025) {
		exp = "😢 Sad";
	}

	return exp;
};

export const expressionToMood = (expression: string): MoodKey | null => {
	const normalized = expression.toLowerCase();

	if (normalized.includes("happy")) return "happy";
	if (normalized.includes("neutral")) return "neutral";
	if (normalized.includes("sad")) return "sad";
	if (normalized.includes("angry")) return "angry";
	if (normalized.includes("romantic")) return "romantic";

	return null;
};
