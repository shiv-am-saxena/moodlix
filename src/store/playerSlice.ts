import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type PlayerState = {
	isPlaying: boolean;
	volume: number;
};

const initialState: PlayerState = {
	isPlaying: false,
	volume: 0.8,
};

const playerSlice = createSlice({
	name: "player",
	initialState,
	reducers: {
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

export const { play, pause, setVolume } = playerSlice.actions;

export default playerSlice.reducer;
