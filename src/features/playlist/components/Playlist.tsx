"use client";

import Image from "next/image";
import { IoPlay, IoTrashOutline } from "react-icons/io5";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "@/store/store";
import { play } from "@/store/playerSlice";
import { clearHistory, clearUpcomingQueue, playSongFromQueueById } from "@/store/playlistSlice";

export default function Playlist() {
    const dispatch = useAppDispatch();
    const upcomingQueue = useSelector((s: RootState) => s.playlist.upcomingQueue);
    const history = useSelector((s: RootState) => s.playlist.history);
    const currentSong = useSelector((s: RootState) => s.playlist.currentSong);
    const activeMood = useSelector((s: RootState) => s.playlist.activeMood);

    const playTrack = (trackId: string) => {
        dispatch(playSongFromQueueById(trackId));
        dispatch(play());
    };

    const clearAllHistory = () => {
        dispatch(clearHistory());
    };

    const clearQueue = () => {
        dispatch(clearUpcomingQueue());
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
                            onClick={clearAllHistory}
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
                        <ul className="flex max-h-full flex-col gap-2 overflow-y-auto pr-1 scrollbar-none">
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
                            Upcoming Songs
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={clearQueue}
                        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-rose-400 transition hover:bg-white/5 hover:text-rose-300"
                    >
                        <IoTrashOutline className="text-base" />
                        Clear
                    </button>
                </div>

                <div className="relative min-h-0 flex-1 overflow-hidden p-3">
                    {upcomingQueue.length ? (
                        <ul className="flex max-h-full flex-col gap-2 overflow-y-auto pr-1 scrollbar-none">
                            {upcomingQueue.map((track) => {
                                const isActive = currentSong?.id === track.id;
                                return (
                                    <li key={track.id}>
                                        <button
                                            type="button"
                                            onClick={() => playTrack(track.id)}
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
                    ) : (
                        <div className="py-10 h-full flex items-center justify-center rounded-2xl border border-dashed border-white/10 text-center text-sm text-zinc-400">
                            No upcoming songs yet.
                        </div>
                    )}
                </div>
            </div>
        </section >
    );
}