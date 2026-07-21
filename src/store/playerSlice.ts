import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Track } from "./playlistSlice";

type PlayerState = {
	currentIndex: number | null;
	isPlaying: boolean;
	volume: number;
};

const initialState: PlayerState = {
	currentIndex: null,
	isPlaying: false,
	volume: 0.8,
};

const playerSlice = createSlice({
	name: "player",
	initialState,
	reducers: {
		setCurrentIndex(state, action: PayloadAction<number | null>) {
			state.currentIndex = action.payload;
		},
		play(state) {
			state.isPlaying = true;
		},
		pause(state) {
			state.isPlaying = false;
		},
		setVolume(state, action: PayloadAction<number>) {
			state.volume = action.payload;
		},
	},
});

export const { setCurrentIndex, play, pause, setVolume } = playerSlice.actions;

export default playerSlice.reducer;
