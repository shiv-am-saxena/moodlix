"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { IoPlay, IoTrashOutline } from "react-icons/io5";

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
        name: "Caller Tune",
        artist: "Neeraj Shridhar & Neeti Mohan",
        album: "Humshakals",
        genre: "Bollywood",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        poster:
            "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Ek Number",
        artist: "Himesh Reshammiya & Neha Kakkar",
        album: "Sanam Teri Kasam",
        genre: "Romantic",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        poster:
            "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Tum Saanson Mein",
        artist: "Himesh Reshammiya & Tulsi Kumar",
        album: "Humraaz",
        genre: "Melody",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        poster:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Lut Jaaon Lut Jaaon",
        artist: "Himesh Reshammiya & Hamsika Iyer",
        album: "Karzzzz",
        genre: "Dance",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        poster:
            "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Naina Re",
        artist: "Himesh Reshammiya, Rahat Fateh Ali Khan",
        album: "Dangerous Ishhq",
        genre: "Sad",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        poster:
            "https://images.unsplash.com/photo-1514320291840-2e0a9bf2c29d?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Aap Ki Khatir",
        artist: "Himesh Reshammiya",
        album: "Aap Ki Khatir",
        genre: "Love",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
        poster:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Ice Cream",
        artist: "Himesh Reshammiya, Yo Yo Honey Singh",
        album: "The Xpose",
        genre: "Party",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
        poster:
            "https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Lagi Lagi",
        artist: "Himesh Reshammiya & Sunidhi Chauhan",
        album: "Aksar",
        genre: "Romantic",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        poster:
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80",
    },
    {
        name: "Ya Ali",
        artist: "Himesh Reshammiya & Sunidhi Chauhan",
        album: "Gangster",
        genre: "Classic",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
        poster:
            "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=300&q=80",
    },
];

export default function Playlist() {
    const audioRef = useRef<HTMLAudioElement>(null);
    const shouldAutoplayRef = useRef(false);
    const [trackIndex, setTrackIndex] = useState(0);
    const [history, setHistory] = useState<Track[]>(tracks);

    const currentTrack = useMemo(() => tracks[trackIndex], [trackIndex]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        audio.currentTime = 0;
        audio.load();
    }, [trackIndex]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !shouldAutoplayRef.current) return;

        shouldAutoplayRef.current = false;

        const start = async () => {
            try {
                await audio.play();
            } catch (error) {
                console.error(error);
            }
        };

        void start();
    }, [trackIndex]);

    const playTrack = (nextTrackIndex: number) => {
        shouldAutoplayRef.current = true;
        setTrackIndex(nextTrackIndex);

        const selectedTrack = tracks[nextTrackIndex];
        setHistory((current) => {
            const filtered = current.filter((track) => track.name !== selectedTrack.name);
            return [selectedTrack, ...filtered].slice(0, 8);
        });
    };
    const stopTrack = () => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        audio.currentTime = 0;
        shouldAutoplayRef.current = false;
        audio.load();
    };

    const clearHistory = () => {
        setHistory([]);
        stopTrack();
    };

    return (
        <section className="flex h-full w-full flex-col gap-4 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/90 text-white backdrop-blur-xl sm:p-3">
            <div
                className={`relative flex min-h-0 flex-col gap-2 rounded-3xl border border-white/10 bg-white/5 h-106`}
            >
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-4">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                            History
                        </h2>
                    </div>

                    {history.length > 0 ?
                        <button
                            type="button"
                            onClick={clearHistory}
                            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-rose-400 transition hover:bg-white/5 hover:text-rose-300"
                        >
                            <IoTrashOutline className="text-base" />
                            Clear
                        </button>
                        :
                        <span className="text-sm text-zinc-400">0 tracks</span>}
                </div>

                <div className={`relative h-full overflow-hidden p-3`}>
                    {history.length ? (
                        <ul className="flex max-h-full flex-col gap-2 overflow-y-auto pr-1">
                            {history.map((track) => (
                                <li
                                    key={`${track.name}-${track.artist}`}
                                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-3 py-3"
                                >
                                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
                                        <Image
                                            src={track.poster}
                                            alt={`${track.name} poster`}
                                            fill
                                            sizes="48px"
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-white">
                                            {track.name}
                                        </p>
                                        <p className="truncate text-xs text-zinc-400">
                                            {track.artist}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                            <div className="py-10 h-full flex items-center justify-center rounded-2xl border border-dashed border-white/10 text-center text-sm text-zinc-400">
                            No songs played yet.
                        </div>
                    )}
                </div>
            </div>
            <div
                className={`relative flex h-full flex-col gap-2 rounded-3xl border border-white/10 bg-white/5 max-h-120`}
            >
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                            Continue Playing
                        </h2>
                        <p className="mt-1 text-sm text-zinc-400">
                            Tap a song to start playback.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={clearHistory}
                        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-rose-400 transition hover:bg-white/5 hover:text-rose-300"
                    >
                        <IoTrashOutline className="text-base" />
                        Clear
                    </button>
                </div>

                <div className="relative min-h-0 flex-1 overflow-hidden p-3">
                    <ul className="flex max-h-full flex-col gap-2 overflow-y-auto pr-1">
                        {tracks.map((track, index) => {
                            const isActive = index === trackIndex;
                            return (
                                <li key={track.name}>
                                    <button
                                        type="button"
                                        onClick={() => playTrack(index)}
                                        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${isActive
                                            ? "bg-white/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                                            : "hover:bg-white/5"
                                            }`}
                                    >
                                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-zinc-800">
                                            <Image
                                                src={track.poster}
                                                alt={`${track.name} poster`}
                                                fill
                                                sizes="64px"
                                                className="object-cover"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-base font-semibold text-zinc-100">
                                                {track.name}
                                            </p>
                                            <p className="truncate text-sm text-zinc-400">
                                                {track.artist}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3 pl-2 text-zinc-400">
                                            <IoPlay className={isActive ? "text-emerald-400" : "text-zinc-500"} />
                                        </div>
                                    </button>
                                    <div className="mx-3 border-b border-white/10" />
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
            <audio
                ref={audioRef}
                src={currentTrack.src}
                preload="metadata"
                onEnded={() => playTrack((trackIndex + 1) % tracks.length)}
            />
        </section >
    );
}