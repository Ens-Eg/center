/* eslint-disable jsx-a11y/alt-text */
import { Icon } from '@iconify/react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Skeleton } from '@mui/material'
import { Box, styled } from '@mui/system'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { LazyImage } from 'react-lazy-images'
import moduleName from 'src/Components/img/1.png'
import CustomAvatar from 'src/@core/components/mui/avatar'

const CustomCloseButton = styled(IconButton)(() => ({
  top: 20,
  right: 20,
  color: 'white',
  position: 'absolute',
  boxShadow: '20px',
  borderRadius: '50%',
  backgroundColor: `#e91e2f !important`,
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(2px, -2px)'
  }
}))
function ImageLoad({
  alt,
  src,
  className,
  stop,
  loading = true,
  notFound,
  isFirstWord,
  isSecondWord,
  id,
  resize = false
}) {
  const [open, setOpen] = useState(false)
  const { locale } = useRouter()
  const [error, setError] = useState(false)

  const loadingApi = `/api/resize?url=${src}&width=5&height=5&blur=1`
  const resizeApi = src

  const handleClose = () => {
    setOpen(false)
  }

  if (isFirstWord) {
    const firstWord = isFirstWord.split(' ')?.[0].slice(0, 1)

    const secondWord = isSecondWord.split(' ')?.[0].slice(0, 1)

    const colors = ['success', 'warning', 'info', 'error', 'primary', 'secondary']
    const randomColor = colors[id % colors.length]

    return (
      <CustomAvatar skin='dark' sx={{ textTransform: 'uppercase' }} color={randomColor} className={className}>
        {firstWord + secondWord}
      </CustomAvatar>
    )
  }

  console.log(error, notFound)

  return (
    <>
      <Dialog
        open={Boolean(open)}
        aria-labelledby='alert-dialog-title'
        aria-describedby='alert-dialog-description'
        onClose={(event, reason) => {
          handleClose()
        }}
      >
        <DialogContent>
          <form noValidate autoComplete='off' className=''>
            <DialogTitle
              component='div'
              sx={{
                textAlign: 'center',
                px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
                pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
              }}
            ></DialogTitle>
            <DialogContent>
              <Grid sx={{ mb: 8 }}>
                <CustomCloseButton
                  onClick={() => {
                    handleClose()
                  }}
                >
                  <Icon icon='tabler:x' fontSize='1.25rem' />
                </CustomCloseButton>
              </Grid>

              <Box className='flex flex-col items-center'>
                <img src={notFound ? moduleName.src : src} alt={alt} style={{ width: '100%' }} />
              </Box>
            </DialogContent>
            <DialogActions className='absolute right-0 bottom-0 left-0 z-10'>
              <Button
                variant='tonal'
                color='secondary'
                onClick={() => {
                  handleClose()
                }}
              >
                {locale === 'ar' ? 'الغاء' : 'Cancel'}
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
      <LazyImage
        src={src}
        alt={alt}
        onClick={() => {
          if (!stop && !error) {
            setOpen(true)
          }
        }}
        className={`relative ${className}`}
        debounceDurationMs={800}
        placeholder={({ imageProps, ref }) => (
          <img
            {...imageProps}
            src={!error ? loadingApi : moduleName.src}
            ref={ref}
            onError={() => setError(true)}
            style={{ width: '100%', cursor: 'pointer', filter: 'blur(10px)' }}
          />
        )}
        actual={({ imageProps }) => (
          <img
            {...imageProps}
            src={error ? moduleName.src : notFound ? moduleName.src : resize ? resizeApi : imageProps.src}
            style={{ width: '100%', cursor: 'pointer' }}
          />
        )}
      />
    </>
  )
}

export default ImageLoad
