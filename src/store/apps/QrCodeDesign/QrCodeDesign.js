import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  data: {
    size: 300,
    bgColor: '#00d2e7',
    fgColor: '#ffffff',
    level: 'L',
    imageSettings: {
      src: '',
      x: undefined,
      y: undefined,
      height: 24,
      width: 24,
      opacity: 1,
      isView: false,
      excavate: true
    }
  }
}

const QrCodeDesign = createSlice({
  name: 'QrCodeDesign',
  initialState,
  reducers: {
    SET_QR_CODE_DESIGN: (state, action) => {
      state.data = action.payload
    }
  }
})

export let { SET_QR_CODE_DESIGN } = QrCodeDesign.actions

export default QrCodeDesign.reducer
