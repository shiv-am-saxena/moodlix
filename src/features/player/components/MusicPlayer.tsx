"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import {
    IoPause,
    IoPlay,
    IoPlayBack,
    IoPlayForward,
    IoPlaySkipBack,
    IoPlaySkipForward,
    IoVolumeHigh,
    IoVolumeLow,
    IoVolumeMute,
} from "react-icons/io5";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "@/store/store";
import { play, pause, setVolume } from "@/store/playerSlice";
import { moveToNextSong, moveToPreviousSong } from "@/store/playlistSlice";

export default function MusicPlayer() {
    const dispatch = useAppDispatch();
    const audioRef = useRef<HTMLAudioElement>(null);
    const isPlaying = useSelector((s: RootState) => s.player.isPlaying);
    const volume = useSelector((s: RootState) => s.player.volume);
    const currentSong = useSelector((s: RootState) => s.playlist.currentSong);
    const activeMood = useSelector((s: RootState) => s.playlist.activeMood);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const track = currentSong;

    const formatTime = (seconds: number) => {
        if (!Number.isFinite(seconds) || seconds < 0) {
            return "--:--";
        }

        const totalSeconds = Math.floor(seconds);
        const minutes = Math.floor(totalSeconds / 60);
        const remainingSeconds = totalSeconds % 60;

        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
    };

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.volume = volume;
    }, [volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (!track) {
            audio.pause();
            audio.currentTime = 0;
            return;
        }

        audio.pause();
        audio.currentTime = 0;
        audio.load();

        if (isPlaying) {
            void audio.play().catch(() => { });
        }
    }, [track, isPlaying]);

    const playTrack = useCallback(() => {
        dispatch(play());
    }, [dispatch]);

    const pauseTrack = useCallback(() => {
        dispatch(pause());
    }, [dispatch]);

    const seekBy = useCallback((seconds: number) => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = Math.min(
            Math.max(audio.currentTime + seconds, 0),
            audio.duration || 0,
        );
        setCurrentTime(audio.currentTime);
    }, []);

    const handleTimelineChange = (event: ChangeEvent<HTMLInputElement>) => {
        const nextTime = Number(event.target.value);
        const audio = audioRef.current;

        setCurrentTime(nextTime);

        if (!audio) return;
        audio.currentTime = nextTime;
    };

    const handlePrevious = useCallback(() => {
        if (!track) return;
        dispatch(moveToPreviousSong());
        dispatch(play());
    }, [dispatch, track]);

    const handleNext = useCallback(() => {
        if (!track) return;
        dispatch(moveToNextSong());
        dispatch(play());
    }, [dispatch, track]);

    useEffect(() => {
        if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
            return;
        }

        const mediaSession = navigator.mediaSession;

        mediaSession.metadata = track
            ? new MediaMetadata({
                title: track.name,
                artist: track.artist,
                album: track.album,
                artwork: track.poster
                    ? [
                        {
                            src: track.poster,
                            sizes: "512x512",
                            type: "image/png",
                        },
                    ]
                    : [],
            })
            : null;

        mediaSession.playbackState = isPlaying ? "playing" : "paused";

        mediaSession.setActionHandler("play", playTrack);
        mediaSession.setActionHandler("pause", pauseTrack);
        mediaSession.setActionHandler("previoustrack", handlePrevious);
        mediaSession.setActionHandler("nexttrack", handleNext);
        mediaSession.setActionHandler("seekbackward", () => seekBy(-10));
        mediaSession.setActionHandler("seekforward", () => seekBy(10));
        mediaSession.setActionHandler("seekto", (details) => {
            const audio = audioRef.current;
            if (!audio) return;

            const nextTime = details.seekTime ?? audio.currentTime;
            audio.currentTime = nextTime;
            setCurrentTime(nextTime);
        });

        if (duration > 0 && Number.isFinite(duration)) {
            mediaSession.setPositionState({
                duration,
                playbackRate: audioRef.current?.playbackRate || 1,
                position: currentTime,
            });
        }

        return () => {
            mediaSession.setActionHandler("play", null);
            mediaSession.setActionHandler("pause", null);
            mediaSession.setActionHandler("previoustrack", null);
            mediaSession.setActionHandler("nexttrack", null);
            mediaSession.setActionHandler("seekbackward", null);
            mediaSession.setActionHandler("seekforward", null);
            mediaSession.setActionHandler("seekto", null);
        };
    }, [track, isPlaying, duration, currentTime, playTrack, pauseTrack, handlePrevious, handleNext, seekBy]);

    const VolumeIcon = volume === 0 ? IoVolumeMute : volume < 0.5 ? IoVolumeLow : IoVolumeHigh;

    if (!track) {
        return (
            <section className="flex h-full w-full flex-col items-center justify-center gap-3 border border-white/10 bg-zinc-950 p-8 text-center text-white">
                <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Emotion-aware Player</p>
                <h2 className="text-3xl font-bold tracking-tight">Waiting for expression</h2>
                <p className="max-w-md text-sm text-zinc-400">
                    Start the camera and detect your facial expression. The app will activate the matching mood playlist automatically.
                </p>
                <p className="text-xs text-zinc-500">Active playlist: {activeMood ? `${activeMood} playlist` : "none"}</p>
            </section>
        );
    }

    return (
        <section className="flex h-full w-full flex-col overflow-hidden border border-white/10 bg-zinc-950 text-white">
            <div className="relative min-h-96 overflow-hidden bg-zinc-900 sm:min-h-110">
                <Image
                    src={track.poster}
                    alt={`${track.name} poster`}
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="object-cover bg-center"
                    priority
                />
                <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/35 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                    <p className="text-xs uppercase tracking-[0.25em] text-zinc-300/80">
                        Now Playing
                    </p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                        {track.name}
                    </h2>
                    <p className="mt-2 text-sm text-zinc-300">
                        {track.artist}
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-4 p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Artist</p>
                        <p className="mt-2 text-lg font-semibold text-ellipsis text-nowrap overflow-hidden">{track.artist}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Album</p>
                        <p className="mt-2 text-lg font-semibold">{track.album}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Mood</p>
                        <p className="mt-2 text-lg font-semibold capitalize">{track.mood}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Song</p>
                        <p className="mt-2 text-lg font-semibold">{track.name}</p>
                    </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
                    <div className="flex items-center justify-between text-sm text-zinc-300">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={duration || 0}
                        value={currentTime}
                        onChange={handleTimelineChange}
                        disabled={!duration}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-white disabled:cursor-not-allowed"
                    />
                </div>

                <div className="grid gap-3 grid-cols-5">
                    <button
                        type="button"
                        onClick={handlePrevious}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10"
                    >
                        <IoPlaySkipBack className="text-lg" />
                    </button>
                    <button
                        type="button"
                        onClick={() => seekBy(-10)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10"
                    >
                        <IoPlayBack className="text-lg" />
                    </button>
                    {isPlaying ? (
                        <button
                            type="button"
                            onClick={pauseTrack}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
                        >
                            <IoPause className="text-lg" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={playTrack}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                        >
                            <IoPlay className="text-lg" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => seekBy(10)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10"
                    >
                        <IoPlayForward className="text-lg" />
                    </button>
                    <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10"
                    >
                        <IoPlaySkipForward className="text-lg" />
                    </button>
                </div>
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
                    <div className="flex items-center justify-between text-sm text-zinc-300">
                        <span className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                            <VolumeIcon className="text-lg" />
                            Volume
                        </span>
                        <span className="w-12 text-right text-sm text-zinc-300">
                            {Math.round(volume * 100)}%
                        </span>
                    </div>

                    <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={volume}
                        onChange={(event) => dispatch(setVolume(Number(event.target.value)))}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
                    />
                </div>
            </div>

            <audio
                ref={audioRef}
                src={track?.src}
                preload="metadata"
                onLoadStart={() => {
                    setCurrentTime(0);
                    setDuration(0);
                }}
                onLoadedMetadata={(event) => {
                    setDuration(event.currentTarget.duration || 0);
                }}
                onDurationChange={(event) => {
                    setDuration(event.currentTarget.duration || 0);
                }}
                onTimeUpdate={(event) => {
                    setCurrentTime(event.currentTarget.currentTime);
                }}
                onEnded={handleNext}
            />
        </section>
    );
}
