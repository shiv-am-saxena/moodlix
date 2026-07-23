"use client";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { play } from "@/store/playerSlice";
import { activateMoodPlaylist, type MoodKey } from "@/store/playlistSlice";
import { RootState, useAppDispatch } from "@/store/store";
import { detectExpression, expressionToMood, init } from "../utils";

type ExpressionHistoryItem = {
    label: string;
    time: string;
};

const HISTORY_STORAGE_KEY = "moodlix-expression-history";

export default function FaceExpression() {
    const dispatch = useAppDispatch();
    const videoRef = useRef<HTMLVideoElement>(null);
    const landmarkerRef = useRef<FaceLandmarker | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const detectTimerRef = useRef<number | null>(null);

    const [cameraStarted, setCameraStarted] = useState(false);
    const [expression, setExpression] = useState("Click Detect");
    const [cancelled, setCancelled] = useState(false);
    const [expressionHistory, setExpressionHistory] = useState<ExpressionHistoryItem[]>(() => {
        if (typeof window === "undefined") return [];

        try {
            const storedHistory = window.localStorage.getItem(HISTORY_STORAGE_KEY);
            return storedHistory ? (JSON.parse(storedHistory) as ExpressionHistoryItem[]) : [];
        } catch (error) {
            console.error(error);
            return [];
        }
    });
    const scores = useRef(new Map<string, number>());
    const activeMood = useSelector((s: RootState) => s.playlist.activeMood);

    const handleStartCamera = () => {
        setCancelled(false);
        setCameraStarted(true);
    };

    const handleStopCamera = () => {
        setCameraStarted(false);
    };

    const applyDetectedMood = useCallback((nextMood: MoodKey | null) => {
        if (!nextMood) return;
        if (activeMood === nextMood) return;

        dispatch(activateMoodPlaylist(nextMood));
        dispatch(play());
    }, [activeMood, dispatch]);

    useEffect(() => {
        try {
            window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(expressionHistory));
        } catch (error) {
            console.error(error);
        }
    }, [expressionHistory]);

    useEffect(() => {
        if (!cameraStarted) return;

        init({ landmarkerRef, videoRef, streamRef, cancelled });

        return () => {
            if (detectTimerRef.current) {
                window.clearInterval(detectTimerRef.current);
                detectTimerRef.current = null;
            }

            setCancelled(true);

            landmarkerRef.current?.close();
            landmarkerRef.current = null;

            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        };
    }, [cameraStarted, cancelled]);

    const handleDetectExpression = () => {
        const detectedExpression = detectExpression({ videoRef, landmarkerRef, scores });

        if (!detectedExpression) return;

        setExpression(detectedExpression);

        applyDetectedMood(expressionToMood(detectedExpression));

        const time = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });

        setExpressionHistory((current) => [
            { label: detectedExpression, time },
            ...current.filter((item) => item.label !== detectedExpression),
        ].slice(0, 5));
    };

    return (
        <section className="flex flex-col items-center gap-6 text-center md:items-center md:text-left">
            <div className="relative min-size-60  flex aspect-square items-center justify-center overflow-hidden rounded-full border border-white/15 bg-linear-to-br from-zinc-900 via-zinc-950 to-black shadow-lg shadow-black/50">
                {cameraStarted ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="size-60 object-cover"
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
                            onClick={handleStartCamera}
                            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-zinc-100"
                        >
                            Start Camera
                        </button>
                    </div>
                )}
            </div>

            {cameraStarted ? (
                <div className="flex w-full flex-col items-center justify-center gap-4 md:items-center md:text-center">
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                            onClick={handleDetectExpression}
                            className="inline-flex items-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-400"
                        >
                            Detect Expression
                        </button>
                        <button
                            onClick={handleStopCamera}
                            className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/10"
                        >
                            Stop Camera
                        </button>
                    </div>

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

            <div className=" hidden md:block w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-4 text-left">
                <div className="mb-3 flex items-center justify-between gap-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                        Recent Expressions
                    </p>
                    <span className="text-xs text-zinc-400">
                        Last 5
                    </span>
                </div>

                {expressionHistory.length ? (
                    <ul className="space-y-2">
                        {expressionHistory.map((item) => (
                            <li
                                key={`${item.label}-${item.time}`}
                                className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-3 py-2"
                            >
                                <span className="text-sm font-medium text-white">
                                    {item.label}
                                </span>
                                <span className="text-xs text-zinc-400">
                                    {item.time}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-zinc-400">
                        No expressions saved yet.
                    </p>
                )}
            </div>
        </section>
    );
}