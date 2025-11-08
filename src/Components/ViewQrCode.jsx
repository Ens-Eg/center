import { Icon } from '@iconify/react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Grid,
  Box,
  IconButton,
  Button,
  Skeleton
} from '@mui/material'
import { styled, useTheme } from '@mui/system'
import { useState, useRef, useEffect } from 'react'
import html2canvas from 'html2canvas'
import { LoadingButton } from '@mui/lab'
import { useIntl } from 'react-intl'
import QrView from './QrView'
import { toast } from 'react-toastify'

function ViewQRCode({ open, close, name, DesignCode }) {
  const CustomCloseButton = styled(IconButton)(() => ({
    top: 0,
    right: 0,
    color: 'white',
    position: 'absolute',
    boxShadow: '20px',
    transform: 'translate(10px, -10px)',
    borderRadius: '10px',
    backgroundColor: `#00cfe8!important`,
    transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
    '&:hover': {
      transform: 'translate(7px, -5px)'
    }
  }))
  const [loading, setLoading] = useState(true)
  const { locale } = useIntl()
  const [downloadLoading, setDownloadLoading] = useState(false)

  const theme = useTheme()
  const qrRef = useRef(null)

  const downloadPNG = () => {
    setDownloadLoading(true)
    if (!qrRef.current) return

    html2canvas(qrRef.current, {
      useCORS: true, // Handle cross-origin images
      scale: 2, // Higher quality
      logging: true, // Helpful for debugging
      windowWidth: qrRef.current.offsetWidth,
      windowHeight: qrRef.current.offsetHeight
    }).then(canvas => {
      const link = document.createElement('a')
      link.download = `${name}-qrcode.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setDownloadLoading(false)
    })
  }

  useEffect(() => {
    if (open) {
      if (!DesignCode.imageSettings.src) {
        setLoading(false)
      }
    }
  }, [open])

  const qrRefs = useRef(null)

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='lg'
      scroll='body'
      open={Boolean(open)}
      onClose={() => {
        setLoading(true)
        setTimeout(() => {
          close()
        }, 0)
      }}
    >
      <DialogTitle
        component='div'
        sx={{
          textAlign: 'center',
          px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
          pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
        }}
      >
        <Typography variant='h3' className='capitalize' sx={{ mb: 2 }}>
          {'View QR Code'}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Grid sx={{ mb: 8 }}>
          <CustomCloseButton onClick={close}>
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
        </Grid>
        <Box className='flex flex-col items-center'></Box>
      </DialogContent>
      <DialogActions
        className='flex justify-center items-center flex-col'
        sx={{
          mt: 4,
          px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
          pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
        }}
      >
        <div ref={qrRef} className='  gap-4 relative flex justify-center items-center w-fit mx-auto'>
          {loading && (
            <div
              className='absolute top-0 left-0 w-full h-full z-10 rounded-lg overflow-hidden'
              style={{ backgroundColor: theme.palette.background.default }}
            >
              <Skeleton variant='rectangular' height={'100%'} className='' />
            </div>
          )}
          <QrView
            qrDesign={{ ...DesignCode, value: `${process.env.WEBSITE_URL}/qr-code/${open}` }}
            setLoading={setLoading}
          />
        </div>
      </DialogActions>

      <div className='sticky bottom-[0]'>
        <DialogActions
          sx={{
            justifyContent: 'end',
            mt: 4,
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <LoadingButton loading={loading || downloadLoading} variant='contained' color='success' onClick={downloadPNG}>
            {locale === 'ar' ? 'تحميل الكود' : 'Download QR Code'}
          </LoadingButton>
          <LoadingButton variant='contained' color='success' onClick={() => {
            navigator.clipboard.writeText(`${process.env.WEBSITE_URL}/qr-code/${open}`)
            toast.success(locale === 'ar' ? 'تم نسخ الرابط' : 'Link Copied')
          }}>
            {locale === 'ar' ? 'نسخ الرابط' : 'Copy Link'}
          </LoadingButton>
          <Button
            variant='tonal'
            color='secondary'
            onClick={() => {
              setLoading(true)
              setTimeout(() => {
                close()
              }, 0)
            }}
          >
            {locale === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  )
}

export default ViewQRCode
