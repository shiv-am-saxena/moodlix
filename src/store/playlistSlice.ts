import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Track = {
	name: string;
	artist: string;
	album: string;
	genre: string;
	src: string;
	poster: string;
};

const initialTracks: Track[] = [
	{
		name: "Caller Tune",
		artist: "Neeraj Shridhar & Neeti Mohan",
		album: "Humshakals",
		genre: "Bollywood",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
		poster: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Ek Number",
		artist: "Himesh Reshammiya & Neha Kakkar",
		album: "Sanam Teri Kasam",
		genre: "Romantic",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
		poster: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Tum Saanson Mein",
		artist: "Himesh Reshammiya & Tulsi Kumar",
		album: "Humraaz",
		genre: "Melody",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
		poster: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Lut Jaaon Lut Jaaon",
		artist: "Himesh Reshammiya & Hamsika Iyer",
		album: "Karzzzz",
		genre: "Dance",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
		poster: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Naina Re",
		artist: "Himesh Reshammiya, Rahat Fateh Ali Khan",
		album: "Dangerous Ishhq",
		genre: "Sad",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
		poster: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2c29d?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Aap Ki Khatir",
		artist: "Himesh Reshammiya",
		album: "Aap Ki Khatir",
		genre: "Love",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
		poster: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Ice Cream",
		artist: "Himesh Reshammiya, Yo Yo Honey Singh",
		album: "The Xpose",
		genre: "Party",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
		poster: "https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Lagi Lagi",
		artist: "Himesh Reshammiya & Sunidhi Chauhan",
		album: "Aksar",
		genre: "Romantic",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
		poster: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80",
	},
	{
		name: "Ya Ali",
		artist: "Himesh Reshammiya & Sunidhi Chauhan",
		album: "Gangster",
		genre: "Classic",
		src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
		poster: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=300&q=80",
	},
];

type PlaylistState = {
	tracks: Track[];
	history: Track[];
};

const initialState: PlaylistState = {
	tracks: initialTracks,
	history: [],
};

const playlistSlice = createSlice({
	name: "playlist",
	initialState,
	reducers: {
		addToHistory(state, action: PayloadAction<Track>) {
			const track = action.payload;
			state.history = [track, ...state.history.filter((t) => t.name !== track.name)].slice(0, 20);
		},
		clearHistory(state) {
			state.history = [];
		},
		setPlaylist(state, action: PayloadAction<Track[]>) {
			state.tracks = action.payload;
		},
	},
});

export const { addToHistory, clearHistory, setPlaylist } = playlistSlice.actions;

export default playlistSlice.reducer;
