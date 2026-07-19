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
        <section className="flex flex-col items-center gap-6 text-center md:items-center md:text-left">
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-full border border-white/15 bg-linear-to-br from-zinc-900 via-zinc-950 to-black shadow-lg shadow-black/50">
                {cameraStarted ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                        style={{
                            transform: "scaleX(-1)",
                        }}
                    />
                ) : (
                    <div className="flex flex-col items-center gap-4 px-10">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/5 text-3xl text-white/80 shadow-inner">
                            M
                        </div>
                        <div className="space-y-1 text-center">
                            <p className="text-lg font-semibold text-white">
                                Camera preview
                            </p>
                            <p className="text-sm text-zinc-400">
                                Start the camera to show your live video here.
                            </p>
                        </div>
                        <button
                            onClick={() => setCameraStarted(true)}
                            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-zinc-100"
                        >
                            Start Camera
                        </button>
                    </div>
                )}
            </div>

            {cameraStarted ? (
                <div className="flex w-full flex-col items-center justify-center gap-4 md:items-center md:text-center">
                    <button
                        onClick={() => detectExpression({ videoRef, landmarkerRef, setExpression, scores })}
                        className="inline-flex items-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-400"
                    >
                        Detect Expression
                    </button>

                    <div className="space-y-1">
                        <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
                            Expression
                        </p>
                        <h2 className="text-3xl font-bold text-white">
                            {expression}
                        </h2>
                    </div>
                </div>
            ) : null}
        </section>
    );
}