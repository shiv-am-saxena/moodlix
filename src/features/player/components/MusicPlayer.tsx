"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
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

type Track = {
    name: string;
    artist: string;
    album: string;
    genre: string;
    src: string;
    poster: string;
};

const tracks: Track[] = [
    {
        name: "Midnight Signal",
        artist: "Neon Atlas",
        album: "After Hours",
        genre: "Synthwave",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        poster:
            "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
    },
    {
        name: "Sunset Drive",
        artist: "Velvet Avenue",
        album: "City Lights",
        genre: "Indie Pop",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        poster:
            "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80",
    },
    {
        name: "Electric Bloom",
        artist: "Orbit Lane",
        album: "Pulse Theory",
        genre: "Electronic",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        poster:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
    },
];

const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60)
        .toString()
        .padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
};

export default function MusicPlayer() {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [trackIndex, setTrackIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.8);

    const track = useMemo(() => tracks[trackIndex], [trackIndex]);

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
        setCurrentTime(0);
        setDuration(0);
        setIsPlaying(false);
        audio.load();
    }, [trackIndex]);

    const playTrack = async () => {
        const audio = audioRef.current;
        if (!audio) return;

        try {
            await audio.play();
            setIsPlaying(true);
        } catch (error) {
            console.error(error);
        }
    };

    const pauseTrack = () => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        setIsPlaying(false);
    };

    const seekBy = (seconds: number) => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = Math.min(
            Math.max(audio.currentTime + seconds, 0),
            duration || audio.duration || 0,
        );
    };

    const handlePrevious = () => {
        setTrackIndex((current) => (current === 0 ? tracks.length - 1 : current - 1));
    };

    const handleNext = () => {
        setTrackIndex((current) => (current + 1) % tracks.length);
    };

    const handleSeek = (value: number) => {
        const audio = audioRef.current;
        if (!audio || !duration) return;

        audio.currentTime = value;
        setCurrentTime(value);
    };

    const VolumeIcon = volume === 0 ? IoVolumeMute : volume < 0.5 ? IoVolumeLow : IoVolumeHigh;

    return (
        <section className="flex h-full w-full flex-col justify-between overflow-hidden border border-white/10 bg-zinc-950 text-white">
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
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={duration || 0}
                        value={currentTime}
                        onChange={(event) => handleSeek(Number(event.target.value))}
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
                        onChange={(event) => setVolume(Number(event.target.value))}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-white"
                    />
                    <span className="w-12 text-right text-sm text-zinc-300">
                        {Math.round(volume * 100)}%
                    </span>
                </div>
            </div>

            <audio
                ref={audioRef}
                src={track.src}
                preload="metadata"
                onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onEnded={handleNext}
            />
        </section>
    );
}
