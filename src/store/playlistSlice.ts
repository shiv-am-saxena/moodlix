import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import songs from "@/data/songsdb.json";

export type MoodKey = "happy" | "neutral" | "sad" | "angry" | "romantic";

export const SUPPORTED_MOODS: MoodKey[] = ["happy", "neutral", "sad", "romantic", "angry"];

type SongRecord = {
	name: string;
	singer: string;
	album: string;
	mood: string;
	link: string;
	poster: string;
};

export type Track = {
	id: string;
	name: string;
	artist: string;
	album: string;
	mood: MoodKey;
	src: string;
	poster: string;
};

type PlaylistState = {
	moodPlaylists: Record<MoodKey, Track[]>;
	activeMood: MoodKey | null;
	currentSong: Track | null;
	upcomingQueue: Track[];
	history: Track[];
	shuffleEnabled: boolean;
};

const shuffleTracks = (tracks: Track[]) => {
	const arr = [...tracks];
	for (let i = arr.length - 1; i > 0; i -= 1) {
		const j = Math.floor(Math.random() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
};

const normalizeMood = (rawMood: string): MoodKey | null => {
	const value = rawMood.trim().toLowerCase();

	if (value === "happy") return "happy";
	if (value === "neutral") return "neutral";
	if (value === "sad") return "sad";
	if (value === "angry") return "angry";
	if (value === "romantic") return "romantic";
	return null;
};

const mapSongToTrack = (song: SongRecord, index: number): Track | null => {
	const mood = normalizeMood(song.mood);
	if (!mood || !song.name || !song.singer || !song.link || !song.poster) {
		return null;
	}

	return {
		id: `${song.name}-${song.singer}-${index}`,
		name: song.name,
		artist: song.singer,
		album: song.album,
		mood,
		src: song.link,
		poster: song.poster,
	};
};

const buildMoodPlaylists = (): Record<MoodKey, Track[]> => {
	const grouped: Record<MoodKey, Track[]> = {
		happy: [],
		neutral: [],
		sad: [],
		angry: [],
		romantic: [],
	};

	(songs as SongRecord[]).forEach((song, index) => {
		const track = mapSongToTrack(song, index);
		if (!track) return;
		grouped[track.mood].push(track);
	});

	return grouped;
};

const addSongToHistory = (history: Track[], song: Track | null) => {
	if (!song) return history;
	if (history.some((item) => item.id === song.id)) return history;
	return [song, ...history].slice(0, 100);
};

const initialState: PlaylistState = {
	moodPlaylists: buildMoodPlaylists(),
	activeMood: null,
	currentSong: null,
	upcomingQueue: [],
	history: [],
	shuffleEnabled: true,
};

const playlistSlice = createSlice({
	name: "playlist",
	initialState,
	reducers: {
		setShuffleEnabled(state, action: PayloadAction<boolean>) {
			state.shuffleEnabled = action.payload;
		},
		activateMoodPlaylist(state, action: PayloadAction<MoodKey>) {
			const mood = action.payload;
			const tracks = state.moodPlaylists[mood] ?? [];

			state.history = addSongToHistory(state.history, state.currentSong);

			if (!tracks.length) {
				state.activeMood = mood;
				state.currentSong = null;
				state.upcomingQueue = [];
				return;
			}

			const ordered = state.shuffleEnabled ? shuffleTracks(tracks) : [...tracks];
			const historyIds = new Set(state.history.map((song) => song.id));
			const remaining = ordered.filter((song) => !historyIds.has(song.id));
			const candidates = remaining.length ? remaining : ordered;
			const [nextCurrent, ...rest] = candidates;

			state.activeMood = mood;
			state.currentSong = nextCurrent ?? null;
			state.upcomingQueue = rest;
		},
		playSongFromQueueById(state, action: PayloadAction<string>) {
			const nextId = action.payload;
			const selectedIndex = state.upcomingQueue.findIndex((track) => track.id === nextId);

			if (selectedIndex < 0) return;

			state.history = addSongToHistory(state.history, state.currentSong);

			const selectedTrack = state.upcomingQueue[selectedIndex];
			state.currentSong = selectedTrack;
			state.upcomingQueue = state.upcomingQueue.filter((track) => track.id !== selectedTrack.id);
		},
		moveToNextSong(state) {
			if (!state.currentSong || !state.activeMood) {
				return;
			}

			state.history = addSongToHistory(state.history, state.currentSong);

			if (!state.upcomingQueue.length) {
				const baseTracks = state.moodPlaylists[state.activeMood] ?? [];
				const playedSet = new Set(state.history.map((track) => track.id));
				playedSet.add(state.currentSong.id);

				let replenished = baseTracks.filter((track) => !playedSet.has(track.id));

				if (!replenished.length) {
					replenished = baseTracks.filter((track) => track.id !== state.currentSong?.id);
				}

				state.upcomingQueue = state.shuffleEnabled ? shuffleTracks(replenished) : replenished;
			}

			const nextSong = state.upcomingQueue[0] ?? null;
			state.currentSong = nextSong;
			state.upcomingQueue = state.upcomingQueue.slice(1);
		},
		moveToPreviousSong(state) {
			if (!state.history.length) {
				return;
			}

			const [previousSong, ...restHistory] = state.history;

			if (state.currentSong) {
				state.upcomingQueue = [state.currentSong, ...state.upcomingQueue.filter((track) => track.id !== state.currentSong?.id)];
			}

			state.currentSong = previousSong;
			state.history = restHistory;
			state.upcomingQueue = state.upcomingQueue.filter((track) => track.id !== previousSong.id);
		},
		clearHistory(state) {
			state.history = [];
		},
		clearUpcomingQueue(state) {
			state.upcomingQueue = [];
		},
		resetPlayerState(state) {
			state.activeMood = null;
			state.currentSong = null;
			state.upcomingQueue = [];
			state.history = [];
		},
	},
});

export const { activateMoodPlaylist, clearHistory, clearUpcomingQueue, moveToNextSong, moveToPreviousSong, playSongFromQueueById, resetPlayerState, setShuffleEnabled } = playlistSlice.actions;

export default playlistSlice.reducer;
