"use client";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { detectExpression, init } from "../utils";

export default function FaceExpression() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const landmarkerRef = useRef<FaceLandmarker | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [cameraStarted, setCameraStarted] = useState(false);
    const [expression, setExpression] = useState("Click Detect");
    const [cancelled, setCancelled] = useState(false);
    const scores = useRef(new Map<string, number>());
    useEffect(() => {
        if (!cameraStarted) return;

        init({ landmarkerRef, videoRef, streamRef, cancelled });

        return () => {
            setCancelled(true);

            landmarkerRef.current?.close();
            landmarkerRef.current = null;

            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        };
    }, [cameraStarted, cancelled]);


    return (
        !cameraStarted ? (
            <button
                onClick={() => setCameraStarted(true)}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white"
            >
                Start Camera
            </button>
        ) : (
            <>
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-fit rounded-xl border border-zinc-700"
                    style={{
                        transform: "scaleX(-1)",
                    }}
                />

                <button
                    onClick={() => detectExpression({ videoRef, landmarkerRef, setExpression, scores })}
                    className="px-5 py-2 rounded-lg bg-green-600 text-white"
                >
                    Detect Expression
                </button>

                <h2 className="text-2xl font-bold text-white">
                    {expression}
                </h2>
            </>
        )
    );
}