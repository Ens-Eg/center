import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import Link from 'next/link'
import select from 'src/Components/img/select.png'
import { useIntl } from 'react-intl'
import ImageLoad from './ImageLoad'

function AddQuestion({ open, setOpen }) {
  const { locale } = useIntl()

  const DynamicQuestion = [
    {
      title: locale === 'ar' ? 'اخيارات' : 'Select',
      img: select.src,
      type: 'select'
    },
    {
      title: locale === 'ar' ? 'صح أو خطأ' : 'True Or False',
      img: select.src,
      type: 'true-or-false'
    },
    {
      title: locale === 'ar' ? 'الترتيب' : 'Sequence',
      img: select.src,
      type: 'sequence'
    },
    {
      title: locale === 'ar' ? 'المطابقة' : 'Matching',
      img: select.src,
      type: 'matching'
    }
  ]

  const StaticQuestion = [
    {
      title: locale === 'ar' ? 'رسم أو مقالي' : 'Drawing/Article',
      img: select.src,
      type: 'drawing-article'
    }
  ]

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='sm'
      scroll='body'
      open={Boolean(open)}
      onClose={() => setOpen(false)}
    >
      <DialogTitle>
        <Typography variant='h3'>{locale === 'ar' ? 'إضافة سؤال' : 'Add Question'}</Typography>
      </DialogTitle>
      <DialogContent>
        <h2 className='text-main-color text-sm font-bold mb-4'>{locale === 'ar' ? 'تصحيح آلي' : 'Automatic Correction'}</h2>
        <div className='grid grid-cols-3 gap-4'>
          {DynamicQuestion.map((item, index) => (
            <Link
              key={index}
              href={`/${locale}/setting/question/${item.type}?lessonView=${open}`}
              className='flex flex-col items-center justify-center bg-main-color rounded-md p-2 gap-2'
            >
              <ImageLoad stop={true} src={item.img} alt={item.title} className=' h-[150px] object-cover rounded-md' />
              <div className='flex items-center justify-center text-white'>{item.title}</div>
            </Link>
          ))}
        </div>
        <h2 className='text-main-color text-sm font-bold mb-4 mt-10'>{locale === 'ar' ? 'تصحيح يدوي' : 'Manual Correction'}</h2>
        <div className='grid grid-cols-3 gap-4'>
          {StaticQuestion.map((item, index) => (
            <Link key={index} href={`/${locale}/setting/question/${item.type}?lessonView=${open}`} className='flex flex-col items-center justify-center bg-main-color rounded-md p-2 gap-2'>
            <ImageLoad stop={true} src={item.img} alt={item.title} className=' h-[150px] object-cover rounded-md' />
              <div className='flex items-center justify-center text-white'>{item.title}</div>
            </Link>
          ))}
        </div>
      </DialogContent>
      <DialogActions
        sx={{
          justifyContent: 'center',
          mt: 4,
          px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
          pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
        }}
      >
        <Button variant='tonal' color='secondary' onClick={() => setOpen(false)}>
          {locale === 'ar' ? 'الغاء' : 'Cancel'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddQuestion
