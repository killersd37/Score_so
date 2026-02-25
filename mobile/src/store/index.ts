import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
    token: string | null;
    user: any | null;
}

const authSlice = createSlice({
    name: 'auth',
    initialState: { token: null, user: null } as AuthState,
    reducers: {
        setCredentials: (state, action: PayloadAction<{ token: string; user: any }>) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
        },
    },
});

const dataSlice = createSlice({
    name: 'data',
    initialState: { score: null, loans: [], eligibility: 0 },
    reducers: {
        setData: (state, action: PayloadAction<{ score: any; loans: any[]; eligibility: number }>) => {
            state.score = action.payload.score;
            state.loans = action.payload.loans;
            state.eligibility = action.payload.eligibility;
        },
    },
});

export const { setCredentials, logout } = authSlice.actions;
export const { setData } = dataSlice.actions;

export const store = configureStore({
    reducer: {
        auth: authSlice.reducer,
        data: dataSlice.reducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
