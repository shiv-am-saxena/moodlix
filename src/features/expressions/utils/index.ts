"use client";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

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
	setExpression: React.Dispatch<React.SetStateAction<string>>;
	scores: React.RefObject<Map<string, number>>;
}

export const detectExpression = ({ videoRef, landmarkerRef, setExpression, scores }: DetectExpressionParams) => {
	const video = videoRef.current;
	const landmarker = landmarkerRef.current;

	if (!video || !landmarker) return;

	const results = landmarker.detectForVideo(video, video.currentTime * 1000);

	if (!results.faceBlendshapes?.length) {
		setExpression("No face detected");
		return;
	}

	scores.current.clear();

	for (const shape of results.faceBlendshapes[0].categories) {
		scores.current.set(shape.categoryName, shape.score);
	}

	const smile = ((scores.current.get("mouthSmileLeft") ?? 0) + (scores.current.get("mouthSmileRight") ?? 0)) / 2;

	const frown = ((scores.current.get("mouthFrownLeft") ?? 0) + (scores.current.get("mouthFrownRight") ?? 0)) / 2;
	const surprise = (scores.current.get("jawOpen") ?? 0) > 0.05 && (scores.current.get("browInnerUp") ?? 0) > 0.05 && (scores.current.get("eyeWideLeft") ?? 0) > 0.05 && (scores.current.get("eyeWideRight") ?? 0) > 0.05;

	let exp = "😐 Neutral";

	if (smile > 0.45) {
		exp = "😄 Happy";
	} else if (surprise) {
		exp = "😲 Surprised";
	} else if (frown > 0.001) {
		exp = "😢 Sad";
	}

	setExpression(exp);
};
