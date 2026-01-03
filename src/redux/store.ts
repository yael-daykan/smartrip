import { configureStore } from '@reduxjs/toolkit'
import userReducer from '../redux/userSlice' // נייבא סלאייס שניצור מיד
import messageReducer from './messageSlice'

export const store = configureStore({
  reducer: {
    user: userReducer,
    message: messageReducer, // מייבא את ה־messageSlice
    },
      devTools: process.env.NODE_ENV !== 'production', // ✅ זה מחבר ל־Redux DevTools

  
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export default store
