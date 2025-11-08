import axios from 'axios'
import Cookies from 'js-cookie'
import { decryptData, encryptDataApi } from './encryption'
import { toast } from 'react-toastify'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

export const getFromGetServerSideProps = async (url, newHeaders = {}) => {
  const headerNew = { ...newHeaders.headers }
  const dataTime = Date.now() / 1000
  const apiKey = `QxqYib5T.nQuzOPudfWIDcL0BiXQWUUyVfw5ud9GG///${dataTime}`

  const apiKeyEncrypt = encryptDataApi(apiKey, process.env.SECRET_KEY)
  try {
    const headers = {
      'x-api-key': apiKeyEncrypt,
      ...headerNew
    }

    const fetchData = await axios.get(`${process.env.API_URL}/${url}`, {
      headers
    })

    return { status: true, data: fetchData }
  } catch (err) {
    console.log(err.message)

    return { status: false, data: [] }
  }
}

export const axiosGet = async (url, locale, token, params = {}, close) => {
  const authToken = Cookies.get('sub')

  try {
    const header = {
      headers: {
        Authorization: `token  ${token ? token : decryptData(authToken).token}`,
        'Accept-Language': locale
      },
      params
    }
    if (close) {
      delete header.headers.Authorization
    }
    const fetchData = await axios.get(`${process.env.API_URL}/${url}`, header)

    return fetchData.data
  } catch (err) {
    if (url === 'auth/info') {
      throw err
    } else {
      return []
    }
  }
}

export const axiosPatch = async (url, locale, data, file, close) => {
  const authToken = Cookies.get('sub')
  const HeaderImg = { 'Content-Type': 'multipart/form-data' }

  const headerToken = file
    ? { ...HeaderImg, Authorization: `token ${decryptData(authToken).token}` }
    : { Authorization: `token ${decryptData(authToken).token}` }

  if (close) {
    delete headerToken.Authorization
  }
  try {
    const fetchData = await axios.patch(`${process.env.API_URL}/${url}`, data, {
      headers: {
        ...headerToken,
        'Accept-Language': locale
      }
    })

    return fetchData.data
  } catch (err) {
    return []
  }
}

export const axiosPost = async (url, locale, data, file, close) => {
  const authToken = Cookies.get('sub')
  const HeaderImg = { 'Content-Type': 'multipart/form-data' }

  const headerToken = file
    ? { ...HeaderImg, Authorization: `token ${decryptData(authToken).token}` }
    : { Authorization: `token ${decryptData(authToken).token}` }

  if (close) {
    delete headerToken.Authorization
  }
  try {
    const fetchData = await axios.post(`${process.env.API_URL}/${url}`, data, {
      withCredentials: true,
      headers: {
        ...headerToken,
        'Accept-Language': locale
      }
    })

    return fetchData.data
  } catch (err) {
    return { status: false, code: err.response.status }
  }
}

export const axiosDelete = async (url, locale) => {
  const authToken = Cookies.get('sub')

  try {
    const fetchData = await axios.delete(`${process.env.API_URL}/${url}`, {
      headers: {
        Authorization: `token  ${decryptData(authToken).token}`,
        'Accept-Language': locale
      }
    })

    return fetchData.data
  } catch (err) {
    return []
  }
}

export const uploadImage = async (file, onProgress, locale, mult, index) => {
  const authToken = Cookies.get('sub')
  if (!file) throw new Error('No file provided')

  // const dataTime = await getApiKey()
  // const apiKey = `QxqYib5T.nQuzOPudfWIDcL0BiXQWUUyVfw5ud9GG///${dataTime}`

  // const apiKeyEncrypt = encryptDataApi(apiKey, process.env.SECRET_KEY)

  console.log(file.name)

  try {
    const response = await axios.post(
      `${process.env.API_URL}/student-interface/upload-image/`,
      { image: file },
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `token  ${decryptData(authToken).token}`,
          'Accept-Language': locale
        },
        onUploadProgress: mult
          ? onProgress
          : progressEvent => {
              const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
              if (onProgress) {
                onProgress(percentCompleted)
              }

              return percentCompleted
            }
      }
    )

    console.log(response.data.url)

    return {
      status: true,
      data: response?.data?.results?.image
    }
  } catch (error) {
    console.log(error)
    toast.error(locale === 'ar' ? 'حدث خطأ في رفع الصورة' : 'Error uploading file: ' + error.message)

    return {
      status: false,
      data: null
    }
  }
}

export const validateImageFile = (file, locale) => {
  if (!file) {
    return { isValid: false, error: locale === 'ar' ? 'لا يوجد ملف' : 'No file provided' }
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error:
        locale === 'ar'
          ? 'يجب أن يكون الصورة في الصيغة JPEG أو PNG أو JPG أو WEBP'
          : 'Only JPEG, PNG, JPG, and WEBP images are allowed'
    }
  }

  return { isValid: true }
}

export const validateImageFilePng = (file, locale) => {
  if (!file) {
    return { isValid: false, error: locale === 'ar' ? 'لا يوجد ملف' : 'No file provided' }
  }

  const allowedTypes = ['image/png']
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: locale === 'ar' ? 'يجب أن يكون الصورة في الصيغة PNG' : 'Only PNG images are allowed'
    }
  }

  return { isValid: true }
}

export const validateImageFileAll = (file, locale) => {
  if (!file) {
    return { isValid: false, error: locale === 'ar' ? 'لا يوجد ملف' : 'No file provided' }
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: locale === 'ar' ? 'يجب أن يكون الصورة في الصيغة PNG' : 'Only PNG images are allowed'
    }
  }

  return { isValid: true }
}

export const validateMediaFile = (file, locale) => {
  if (!file) {
    return { isValid: false, error: locale === 'ar' ? 'لا يوجد ملف' : 'No file provided' }
  }

  // Allowed types for images, videos, and audio
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  const allowedVideoTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm']
  const allowedAudioTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/mp3']
  const allowedTypes = [...allowedImageTypes, ...allowedVideoTypes, ...allowedAudioTypes]

  // Check if file type is allowed
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error:
        locale === 'ar'
          ? 'يجب أن يكون الملف صورة بصيغة JPEG أو PNG أو JPG أو WEBP، أو فيديو بصيغة MP4 أو MOV أو AVI أو WEBM، أو صوت بصيغة MP3 أو WAV أو OGG أو AAC'
          : 'Only JPEG, PNG, JPG, WEBP images, MP4, MOV, AVI, WEBM videos, and MP3, WAV, OGG, AAC audio files are allowed'
    }
  }

  // If all conditions are met
  return { isValid: true }
}

export const downloadImagesAsZip = async images => {
  const zip = new JSZip()

  // Fetch and add each image to the ZIP file
  const imagePromises = images.map(async (image, index) => {
    const response = await fetch(image)
    const blob = await response.blob()
    zip.file(`image${index + 1}.jpg`, blob) // Customize file name if needed
  })

  await Promise.all(imagePromises) // Wait for all images to be added

  // Generate the ZIP file and trigger download
  const zipBlob = await zip.generateAsync({ type: 'blob' })
  saveAs(zipBlob, 'images.zip')
}

export const UrlTranAr = async string => {
  const res = await fetch(`https://api.datpmt.com/api/v1/dictionary/translate?string=${string}&from_lang=ar&to_lang=en`)
  if (res.ok) {
    return res.json()
  }

  return ''
}

export const UrlTranEn = async string => {
  const res = await fetch(`https://api.datpmt.com/api/v1/dictionary/translate?string=${string}&from_lang=en&to_lang=ar`)
  if (res.ok) {
    return res.json()
  }

  return ''
}

export const typeOfFile = file => {
  if (
    file.type.includes('/png') ||
    file.type.includes('/jpg') ||
    file.type.includes('/jpeg') ||
    file.type.includes('/webp')
  ) {
    return 'image'
  } else if (
    file.type.includes('/mp4') ||
    file.type.includes('/mov') ||
    file.type.includes('/avi') ||
    file.type.includes('/webm')
  ) {
    return 'video'
  } else if (
    file.type.includes('/mp3') ||
    file.type.includes('/mpeg') ||
    file.type.includes('/wav') ||
    file.type.includes('/ogg') ||
    file.type.includes('/aac')
  ) {
    return 'audio'
  }
}

export const typeOfFileUrl = file => {
  if (file.includes('.png') || file.includes('.jpg') || file.includes('.jpeg') || file.includes('.webp')) {
    return 'image'
  } else if (file.includes('.mp4') || file.includes('.mov') || file.includes('.avi') || file.includes('.webm')) {
    return 'video'
  } else if (
    file.includes('.mp3') ||
    file.includes('.mpeg') ||
    file.includes('.wav') ||
    file.includes('.ogg') ||
    file.includes('.aac')
  ) {
    return 'audio'
  }
}
