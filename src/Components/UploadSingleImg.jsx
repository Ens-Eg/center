import { useTheme } from '@emotion/react'
import { CircularProgress, Typography } from '@mui/material'
import { Box } from '@mui/system'
import React from 'react'
import { FaFilePdf, FaImage } from 'react-icons/fa'
import { useIntl } from 'react-intl'

export default function UploadSingleImg({
  handleFileChange,
  selectedFile,
  loadingButton,
  progress,
  type,
  selectedImage
}) {
  const theme = useTheme()
  const { locale } = useIntl()
  const url = `/api/download?imageId=`

  return (
    <div
      style={{ background: theme.palette.background.paper, borderColor: theme.palette.divider }}
      className={`relative p-6 rounded-lg border-2 border-dashed cursor-pointer`}
      id='dropzone'
    >
      <input
        type='file'
        accept={type === 'pdf' ? '.pdf' : '.png,.jpg,.jpeg,.webp'}
        className='absolute inset-0 z-50 w-full h-full opacity-0 cursor-pointer'
        onChange={e => handleFileChange(e, selectedImage)}
      />
      <div className='text-center cursor-pointer'>
        {type === 'pdf' ? <FaFilePdf className='mx-auto text-4xl' /> : <FaImage className='mx-auto text-4xl' />}
        <h3 className='mt-2 text-sm font-medium'>
          <label htmlFor='file-upload' className='relative cursor-pointer'>
            <span>
              {type === 'pdf'
                ? locale === 'ar'
                  ? 'قم بتحميل الملف'
                  : 'Drag and drop'
                : locale === 'ar'
                ? 'قم بتحميل الصورة'
                : 'Drag and drop'}
            </span>
            <span className='text-indigo-600'> {locale === 'ar' ? 'أو' : 'or'}</span>{' '}
            <span>{locale === 'ar' ? 'استعرض' : 'browse'}</span> <span>{locale === 'ar' ? 'لتحميل' : 'to upload'}</span>
            <input
              id='file-upload'
              name='file-upload'
              accept={type === 'pdf' ? '.pdf' : '.png,.jpg,.jpeg,.webp'}
              type='file'
              className='sr-only'
              onChange={e => handleFileChange(e, selectedImage)}
            />
          </label>
        </h3>
        <p className='mt-1 text-xs'>
          {type === 'pdf'
            ? locale === 'ar'
              ? 'pdf حتى 10MB'
              : 'pdf up to 10MB'
            : locale === 'ar'
            ? 'jpeg , png , jpg  , webp حتى 10MB'
            : 'jpeg , png , jpg  , webp up to 10MB'}
        </p>
      </div>
      {selectedFile && (
        <Box className='relative mx-auto mt-4 text-center w-fit'>
          {loadingButton && (
            <div className='flex absolute inset-0 z-50 justify-center items-center rounded-md bg-black/50'>
              <CircularProgress variant='determinate' value={progress} size={45} thickness={4} className='text-white' />
              <Typography
                variant='h4'
                sx={{ fontSize: '14px' }}
                component='p'
                className='absolute top-1/2 left-1/2 z-40 text-white -translate-x-1/2 -translate-y-1/2'
              >
                {progress}%
              </Typography>
            </div>
          )}
          {type === 'pdf' ? (
            <div
              className='flex justify-center items-center'
              onClick={() => {
                if (typeof selectedFile === 'string') {
                  window.open(selectedFile, '_blank')
                }
              }}
            >
              {selectedFile ? (typeof selectedFile === 'string' ? selectedFile : selectedFile.name) : ''}
            </div>
          ) : (
            <img
              src={
                selectedFile
                  ? typeof selectedFile === 'string'
                    ? '/api/resize?url=' + selectedFile + '&width=50&height=50'
                    : URL.createObjectURL(selectedFile)
                  : ''
              }
              alt=''
              className='w-[50px] h-[50px] rounded-md object-cover'
            />
          )}
        </Box>
      )}
    </div>
  )
}
