// ** Toolkit imports
import { configureStore } from '@reduxjs/toolkit'

import auth from './apps/authSlice/authSlice'
import LoadingHome from './apps/LoadingMainSlice/LoadingMainSlice'
import calendar from './apps/calendar/index'
import QrCodeDesign from './apps/QrCodeDesign/QrCodeDesign'

export const store = configureStore({
  reducer: {
    auth,
    LoadingHome,
    QrCodeDesign,
    calendar
  },

  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false
    })
})
