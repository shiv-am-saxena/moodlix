import { configureStore } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";
import playlistReducer from "./playlistSlice";
import playerReducer from "./playerSlice";

export const store = configureStore({
	reducer: {
		playlist: playlistReducer,
		player: playerReducer,
	},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();

export default store;
