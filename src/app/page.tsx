"use client";
import React from 'react'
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
		<div className="bg-zinc-100 dark:bg-zinc-900 h-screen w-screen flex flex-col items-center justify-center p-8 gap-6">
			<FaceExpression />
		</div>
	)
}
