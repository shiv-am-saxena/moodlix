"use client";
import MusicPlayer from "@/features/player/components/MusicPlayer";
import Playlist from "@/features/playlist/components/Playlist";
import dynamic from "next/dynamic";

const FaceExpression = dynamic(
	() => import("@/features/expressions/components/Stream"),
	{
		ssr: false,
		loading: () => <p>Loading camera...</p>,
	}
);

export default function Home() {
	return (
		<div className="grid min-h-[calc(100vh-4.5rem)] w-full grid-cols-[1fr_2fr_1fr] bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-white">
			<aside className="flex items-center justify-center border-r border-zinc-300 p-3 dark:border-zinc-800">
				<div className="flex h-full min-h-75 items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white/60 p-8 text-center text-lg font-medium text-zinc-500 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-white/5 dark:text-zinc-300">
					<FaceExpression />
				</div>
			</aside>
			<main className="border-r border-zinc-300 p-3 dark:border-zinc-800">
				<div className="flex h-full min-h-75 items-center justify-center overflow-hidden rounded-3xl border border-zinc-300 bg-white/60 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-white/5">
					<MusicPlayer />
				</div>
			</main>
			<aside className="flex items-center justify-center p-3">
				<div className="flex h-full min-h-75 w-full items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white/60 p-8 text-center text-lg font-medium text-zinc-500 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-white/5 dark:text-zinc-300">
					Right content area
				</div>
			</aside>
		</div>
	)
}
