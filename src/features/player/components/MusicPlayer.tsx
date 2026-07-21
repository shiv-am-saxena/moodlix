"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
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
import { setCurrentIndex, play, pause, setVolume } from "@/store/playerSlice";
import { addToHistory } from "@/store/playlistSlice";

const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60)
        .toString()
        .padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
};

export default function MusicPlayer() {
    const dispatch = useAppDispatch();
    const audioRef = useRef<HTMLAudioElement>(null);
    const currentIndex = useSelector((s: RootState) => s.player.currentIndex);
    const isPlaying = useSelector((s: RootState) => s.player.isPlaying);
    const volume = useSelector((s: RootState) => s.player.volume);
    const tracks = useSelector((s: RootState) => s.playlist.tracks);

    const index = currentIndex ?? 0;
    const track = useMemo(() => tracks[index] ?? tracks[0], [tracks, index]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.volume = volume;
    }, [volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        audio.currentTime = 0;
        audio.load();

        if (isPlaying) {
            void audio.play().catch(() => { });
        }
    }, [index, isPlaying]);

    const playTrack = () => {
        dispatch(play());
    };

    const pauseTrack = () => {
        dispatch(pause());
    };

    const seekBy = (seconds: number) => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = Math.min(
            Math.max(audio.currentTime + seconds, 0),
            audio.duration || 0,
        );
    };

    const handlePrevious = () => {
        if (!tracks.length) return;
        const prev = (index === 0 ? tracks.length - 1 : index - 1) as number;
        // push current into history if exists
        if (tracks[index]) dispatch(addToHistory(tracks[index]));
        dispatch(setCurrentIndex(prev));
        dispatch(play());
    };

    const handleNext = () => {
        if (!tracks.length) return;
        const next = ((index + 1) % tracks.length) as number;
        if (tracks[index]) dispatch(addToHistory(tracks[index]));
        dispatch(setCurrentIndex(next));
        dispatch(play());
    };

    const handleSeek = (value: number) => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = value;
    };

    const VolumeIcon = volume === 0 ? IoVolumeMute : volume < 0.5 ? IoVolumeLow : IoVolumeHigh;

    return (
        <section className="flex h-full w-full flex-col overflow-hidden border border-white/10 bg-zinc-950 text-white">
            <div className="relative min-h-96 overflow-hidden bg-zinc-900 sm:min-h-110">
                <Image
                    src={track.poster}
                    alt={`${track.name} poster`}
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="object-cover"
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
                        <p className="mt-2 text-lg font-semibold">{track.artist}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Album</p>
                        <p className="mt-2 text-lg font-semibold">{track.album}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Genre</p>
                        <p className="mt-2 text-lg font-semibold">{track.genre}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Song</p>
                        <p className="mt-2 text-lg font-semibold">{track.name}</p>
                    </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
                    <div className="flex items-center justify-between text-sm text-zinc-300">
                        <span>--:--</span>
                        <span>--:--</span>
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={0}
                        value={0}
                        readOnly
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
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

                <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                        <VolumeIcon className="text-lg" />
                        Volume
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
                    <span className="w-12 text-right text-sm text-zinc-300">
                        {Math.round(volume * 100)}%
                    </span>
                </div>
            </div>

            <audio
                ref={audioRef}
                src={track?.src}
                preload="metadata"
                onEnded={handleNext}
            />
        </section>
    );
}
