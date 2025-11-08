import { yupResolver } from '@hookform/resolvers/yup'
import { Icon } from '@iconify/react'
import { LoadingButton } from '@mui/lab'
import { IoIosImages } from 'react-icons/io'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Tooltip,
  Typography
} from '@mui/material'
import { styled, useTheme } from '@mui/material/styles'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useIntl } from 'react-intl'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import { axiosGet, axiosPatch, axiosPost } from '../axiosCall'
import { toast } from 'react-toastify'
import Collapse from '@kunukn/react-collapse'
import { IoClose } from 'react-icons/io5'
import ImageLoad from '../ImageLoad'
import { debounce } from 'lodash'
import CustomAutocomplete from 'src/@core/components/mui/autocomplete'
import { Player } from 'video-react'
import Editor from '../Editor'
import IconifyIcon from '../icon'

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

export default function AddLesson({ open, setOpen, setRefresh, id, kind }) {
  const { locale, messages } = useIntl()
  const [loadingBtn, setLoadingBtn] = useState(false)
  const [image, setImage] = useState(false)
  const [imageThumbnail, setImageThumbnail] = useState(false)
  const [files, setFiles] = useState([])
  const [youTubeLinks, setYouTubeLinks] = useState([])

  const schema = yup.object().shape({
    name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters'),
    description: yup.string(),
    showNextVideo: yup.boolean(),
    notes: yup.string()
  })

  const schemaPage = yup.object().shape({
    name: yup
      .string()
      .required(messages.required)
      .min(3, locale === 'ar' ? 'يجب ان يكون الاسم اكثر من 3 احرف' : 'Name must be more than 3 characters'),
    grade: yup.object().nullable().required(messages.required)
  })

  const defaultValues = {
    name: '',
    description: '',
    showNextLesson: false,
    type_of_question: 'practices',
    notes: ''
  }

  const defaultValuesPage = {
    name: '',
    description: '',
    group: null,
    showNextLesson: false
  }

  const {
    control,
    setError,
    setValue,
    reset,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(kind === 'page' ? schemaPage : schema),
    defaultValues: kind === 'page' ? defaultValuesPage : defaultValues,
    mode: 'onChange'
  })

  const setValueWithTrigger = useCallback(
    (name, value) => {
      setValue(name, value)
      trigger(name)
    },
    [setValue, trigger]
  )

  // Grade
  const [openGrade, setOpenGrade] = useState(false)
  const [optionsGrade, setOptionsGrade] = useState([])
  const [inputValueGrade, setInputValueGrade] = useState('')
  const [loadingSearchGrade, setLoadingSearchGrade] = useState(false)

  const fetchDataGrade = useCallback(
    async searchText => {
      try {
        setLoadingSearchGrade(true)
        const response = await axiosGet(`structure/year-stage/?search=${searchText}`, locale)
        if (response.status) {
          const formattedOptions = response.results.map(item => ({
            id: item.id,
            label: item.name
          }))
          setOptionsGrade(formattedOptions)
        }
      } finally {
        setLoadingSearchGrade(false)
      }
    },
    [locale]
  )

  // تثبيت الدالة المؤجلة بحيث لا يتم إعادة إنشائها في كل مرة يتغير فيها المكون
  const debouncedFetchGrade = useMemo(() => debounce(fetchDataGrade, 500), [fetchDataGrade])

  useEffect(() => {
    if (kind === 'page' && open) {
      debouncedFetchGrade(inputValueGrade)
    }
  }, [inputValueGrade, debouncedFetchGrade, kind, open])

  const [refreshEditor, setRefreshEditor] = useState(0)

  useEffect(() => {
    if (typeof open !== 'boolean') {
      setValueWithTrigger('name', open.title)
      setValueWithTrigger('description', open.description ?? '')
      setValueWithTrigger('showNextLesson', open.next_question)
      setValueWithTrigger('notes', open.notes ?? '')
      setYouTubeLinks(open.links ? JSON.parse(open.links) : [])
      setRefreshEditor(prev => prev + 1)
      if (open.content_file) {
        setImage(open.content_file)
      }
      if (open.poster) {
        setImageThumbnail(open.poster)
      }

      if (kind === 'page') {
        setValueWithTrigger('grade', {
          id: open.year_stage_info.id,
          label: open.year_stage_info.name
        })
      }
    } else {
      if (open) {
        setRefreshEditor(0)
      }
    }
  }, [open, setValueWithTrigger])
  const [loadingClose, setLoadingClose] = useState(false)

  const close = () => {
    setOpen(false)
    setLoadingClose(true)
    setTimeout(() => {
      setLoadingClose(false)
      setYouTubeLinks([])
      setImage(false)
      setImageThumbnail(false)
      setFiles([])
      reset()
      setInputValueGrade('')
      setOptionsGrade([])
      setLoadingSearchGrade(false)
      setOpenGrade(false)
    }, 500)
  }

  const onSubmit = data => {
    setLoadingBtn(true)
    const formData = new FormData()
    formData.append('title', data.name)
    if (kind !== 'page') {
      formData.append('subject', id)
    } else {
      formData.append('subject', data.grade.id)
    }
    formData.append('description', data.description)
    formData.append('next_question', data.showNextLesson)
    formData.append('notes', data.note)
    if (youTubeLinks.length !== 0) {
      formData.append('links', JSON.stringify(youTubeLinks))
    }

    if (!image) {
      toast.error(locale === 'ar' ? 'يجب اختيار صوره او فيديو' : 'Please select an image or video')
      setLoadingBtn(false)

      return
    }
    if (image && typeof image !== 'string') {
      formData.append('content_file', image)
      if (imageThumbnail) {
        formData.append('poster', imageThumbnail)
      }
    }
    files.forEach(file => {
      formData.append('created_files', file)
    })
    if (typeof open !== 'boolean') {
      axiosPatch(`structure/lessons/${open.id}/`, locale, formData)
        .then(res => {
          if (res.status) {
            toast.success(locale === 'ar' ? `تم تعديل الدرس بنجاح` : `Lesson updated successfully`)
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    } else {
      axiosPost(`structure/lessons/`, locale, formData)
        .then(res => {
          if (res.status) {
            toast.success(locale === 'ar' ? `تم اضافة الدرس بنجاح` : `Lesson added successfully`)
            close()
            setRefresh(prev => prev + 1)
          }
        })
        .finally(() => {
          setLoadingBtn(false)
        })
    }
  }

  const extractRandomFrameAsFile = videoFile => {
    return new Promise((resolve, reject) => {
      // إنشاء عنصر فيديو لتحميل الملف
      const video = document.createElement('video')
      video.preload = 'metadata'
      const url = URL.createObjectURL(videoFile)
      video.src = url

      // عند تحميل بيانات الميتاداتا، يتم اختيار وقت عشوائي ضمن مدة الفيديو
      video.addEventListener('loadedmetadata', () => {
        const duration = video.duration
        const randomTime = Math.random() * duration
        video.currentTime = randomTime
      })

      // عند الانتقال إلى الوقت المحدد، يتم رسم الإطار على canvas
      video.addEventListener('seeked', () => {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

        // تحويل محتويات الـ canvas إلى Blob ثم إلى File
        canvas.toBlob(blob => {
          if (blob) {
            const fileFromBlob = new File([blob], 'thumbnail.png', { type: 'image/png' })
            URL.revokeObjectURL(url)
            resolve(fileFromBlob)
          } else {
            URL.revokeObjectURL(url)
            reject(new Error('Could not extract frame as file'))
          }
        }, 'image/png')
      })

      video.addEventListener('error', error => {
        URL.revokeObjectURL(url)
        reject(error)
      })
    })
  }

  const handleImageChangeNew = async event => {
    if (event.target.files[0]) {
      try {
        const file = event.target.files[0]

        if (file.size <= 5 * 1024 * 1024) {
          if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
            if (file.type.startsWith('video/')) {
              const thumbnailFile = await extractRandomFrameAsFile(file)
              setImageThumbnail(thumbnailFile)
            } else {
              setImageThumbnail(false)
            }
            setImage(file)
          } else {
            toast.error(messages.FileSizeExceeds)
          }
        } else {
          toast.error(messages.InvalidFileType)
        }
        event.target.value = ''
      } catch (error) {
        console.error('Error:', error)
      }
    }
  }

  const addFile = () => {
    if (event.target.files[0]) {
      try {
        const file = event.target.files[0]
        if (file.size <= 5 * 1024 * 1024) {
          if (
            file.type === 'application/pdf' ||
            file.type === 'application/msword' ||
            file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          ) {
            setFiles(prev => [...prev, file])
          } else {
            toast.error(messages.InvalidFileType)
          }
        } else {
          toast.error(messages.FileSizeExceeds)
        }
        event.target.value = ''
      } catch (error) {
        console.error('Error:', error)
      }
    }
  }
  const theme = useTheme()

  const removeFile = index => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }
  const videoLinkRef = useRef(null)
  const [videoLink, setVideoLink] = useState('')

  const addVideo = () => {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)(\/[^\s]*)?$/

    if (youtubeRegex.test(videoLink)) {
      setYouTubeLinks(prev => [...prev, videoLink])
      setVideoLink('')
      videoLinkRef.current.value = ''
    } else {
      toast.error(locale === 'ar' ? 'يجب ادخال رابط يوتيوب' : 'Please enter a youtube link')
    }
  }

  const removeVideo = index => {
    setYouTubeLinks(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      fullWidth
      maxWidth='lg'
      scroll='body'
      open={Boolean(open)}
      onClose={close}
    >
      <form noValidate autoComplete='off' className='relative' onSubmit={handleSubmit(onSubmit)}>
        {loadingClose && (
          <div
            className='flex absolute inset-0 z-10 justify-center items-center rounded-md'
            style={{ backgroundColor: theme.palette.background.paper }}
          >
            <CircularProgress size={50} variant='indeterminate' />
          </div>
        )}
        <DialogTitle
          component='div'
          sx={{
            textAlign: 'center',
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <Typography variant='h3' sx={{ mb: 2 }}>
            {typeof open !== 'boolean'
              ? locale === 'ar'
                ? 'تعديل' + ' ' + open.title
                : 'Edit' + ' ' + open.title
              : locale === 'ar'
              ? 'اضافة ' + 'درس'
              : 'Add ' + 'Lesson'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid sx={{ mb: 8 }}>
            <CustomCloseButton onClick={close}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </Grid>
          <Box className='flex flex-col items-center'>
            <div className='w-full'>
              <div className='relative || text-center || h-[150px] || w-[150px] || rounded-full || mb-4 || mx-auto || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                <div className='absolute || inset-0'>
                  <Collapse
                    style={{ width: '100%' }}
                    transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                    isOpen={Boolean(image)}
                  >
                    <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                      <IoClose
                        onClick={() => {
                          setImage(false)
                        }}
                      />
                    </span>
                    <div className='h-[150px] || rounded-full || w-[150px] || overflow-hidden'>
                      {image &&
                        (typeof image === 'string' ? (
                          <img
                            src={image.includes('video') ? imageThumbnail : image}
                            alt={''}
                            className='w-full || h-full  !object-cover'
                          />
                        ) : (
                          <img
                            src={
                              image.type.includes('video')
                                ? URL?.createObjectURL(imageThumbnail)
                                : URL?.createObjectURL(image)
                            }
                            alt={''}
                            className='w-full || h-full  !object-cover'
                          />
                        ))}
                    </div>
                  </Collapse>
                </div>
                <Collapse
                  style={{ width: '100%' }}
                  transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(!image)}
                >
                  <div className='text-mainColor'>
                    <IoIosImages className='mx-auto text-4xl' />

                    <h2>{locale === 'ar' ? 'اختر صوره او فيديو' : 'Select image or video'}</h2>
                  </div>
                </Collapse>

                <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                  <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                    <input
                      style={{ cursor: 'pointer' }}
                      name='file'
                      className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                      type='file'
                      onChange={handleImageChangeNew}
                      accept='image/*, video/*'
                    />
                  </div>
                </div>
              </div>
            </div>
            <Controller
              name='name'
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange } }) => (
                <Box sx={{ position: 'relative', width: '100%' }}>
                  <CustomTextField
                    fullWidth
                    value={value}
                    id='refer-name'
                    onChange={e => {
                      onChange(e.target.value) // Update value in the form state
                    }}
                    error={Boolean(errors.name)}
                    {...(errors.name && { helperText: errors.name.message })}
                    label={locale === 'ar' ? 'الاسم' : 'Name'}
                  />
                </Box>
              )}
            />
            {kind === 'page' && (
              <>
                <Controller
                  name='grade'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <CustomAutocomplete
                      value={value}
                      onChange={(_, newValue) => {
                        onChange(newValue)
                      }}
                      fullWidth
                      className='!mt-4'
                      open={openGrade}
                      onOpen={() => setOpenGrade(true)}
                      onClose={() => setOpenGrade(false)}
                      options={optionsGrade}
                      loading={loadingSearchGrade}
                      inputValue={inputValueGrade}
                      onInputChange={(_, newInputValue) => {
                        setInputValueGrade(newInputValue)
                      }}
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          fullWidth
                          label={locale === 'ar' ? 'الفصل' : 'Grade'}
                          error={Boolean(errors.grade)}
                          {...(errors.grade && { helperText: errors.grade.message })}
                          variant='outlined'
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingSearchGrade ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                    />
                  )}
                />
              </>
            )}
            <div className='mt-4 w-full'>
              <Controller
                name='showNextLesson'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={value}
                        onChange={e => onChange(e.target.checked)}
                        color='primary'
                        size='small'
                      />
                    }
                    label={
                      locale === 'ar'
                        ? 'عرض الدرس التالي عند الانتهاء من الامتحان'
                        : 'Show next lesson when complete exam'
                    }
                  />
                )}
              />
            </div>
            <div className='mt-4 w-full'>
              <Controller
                name='type_of_question'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <CustomTextField
                    value={value}
                    select
                    fullWidth
                    onChange={(_, newValue) => {
                      onChange(newValue)
                    }}
                    label={locale === 'ar' ? 'نوع السؤال' : 'Type of Question'}
                  >
                    <MenuItem value='practices'>{locale === 'ar' ? 'تدريبي' : 'Practices'}</MenuItem>
                    <MenuItem value='exam'>{locale === 'ar' ? 'امتحان' : 'Exam'}</MenuItem>
                  </CustomTextField>
                )}
              />
            </div>

            <div className='p-4 mt-4 w-full rounded-md border border-dashed border-main-color'>
              <div className='flex gap-2 justify-between items-center'>
                <h2 className='text-xl'>{locale === 'ar' ? 'الملفات' : 'Files'}</h2>
                <Button
                  startIcon={<Icon icon='ph:upload-fill' />}
                  variant='contained'
                  color='primary'
                  component='label'
                >
                  {locale === 'ar' ? 'اضافة ملفات' : 'Add files'}
                  <input
                    type='file'
                    accept='pdf/*, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                    hidden
                    onChange={e => addFile(e)}
                  />
                </Button>
              </div>
              <div className='flex flex-col gap-2 mt-4'>
                {files.map((file, index) => (
                  <div
                    key={index}
                    className='flex gap-2 justify-between items-center p-2 rounded-md border border-dashed border-main-color'
                  >
                    <h2 className='text-md'>{file.name.split('.').length > 1 ? file.name.split('.')[0] : file.name}</h2>
                    <Tooltip title={locale === 'ar' ? 'حذف' : 'Delete'}>
                      <IconButton size='small' color='error' onClick={() => removeFile(index)}>
                        <IconifyIcon icon='tabler:trash' />
                      </IconButton>
                    </Tooltip>
                  </div>
                ))}
              </div>
              {files.length === 0 && (
                <div className='flex gap-2 justify-between items-center'>
                  <h2 className='flex flex-col gap-1 justify-center items-center mt-2 w-full text-sm text-center md:flex-row'>
                    <Icon icon='tabler:file-text' fontSize='1.25rem' />
                    {locale === 'ar' ? 'يمكن اضافة ملفات ' : 'Allowed files are '}
                    <span className='text-main-color'>(pdf, docx, doc , pptx, xlsx, xls)</span>
                  </h2>
                </div>
              )}
            </div>
            <div className='p-4 mt-4 w-full rounded-md border border-dashed border-main-color'>
              <div className='flex gap-2 justify-between items-center'>
                <h2 className='text-xl'>{locale === 'ar' ? 'فديوهات يوتيوب' : 'Youtube videos'}</h2>
              </div>
              <div className='flex gap-2 justify-between items-center mt-3'>
                <CustomTextField
                  fullWidth
                  label={locale === 'ar' ? 'رابط الفديو' : 'Video link'}
                  className='w-full max-w-[500px]'
                  defaultValue={videoLink}
                  ref={videoLinkRef}
                  onBlur={e => setVideoLink(e.target.value)}
                />
                <Button
                  startIcon={<Icon icon='ph:youtube-logo' />}
                  variant='contained'
                  color='primary'
                  onClick={() => addVideo()}
                >
                  {locale === 'ar' ? 'اضافة فديوهات' : 'Add videos'}
                </Button>
              </div>
              <div className='flex flex-col gap-2 mt-4'>
                {youTubeLinks.map((link, index) => (
                  <div
                    key={index}
                    className='flex gap-2 justify-between items-center p-2 rounded-md border border-dashed border-main-color'
                  >
                    <a
                      href={link}
                      target='_blank'
                      className='text-md  underline text-main-color ] overflow-hidden text-ellipsis'
                    >
                      {link}
                    </a>
                    <Tooltip title={locale === 'ar' ? 'حذف' : 'Delete'}>
                      <IconButton size='small' color='error' onClick={() => removeVideo(index)}>
                        <IconifyIcon icon='tabler:trash' />
                      </IconButton>
                    </Tooltip>
                  </div>
                ))}
              </div>
              {youTubeLinks.length === 0 && (
                <div className='flex gap-2 justify-between items-center'>
                  <h2 className='flex flex-col gap-1 justify-center items-center mt-2 w-full text-sm text-center md:flex-row'>
                    <Icon icon='tabler:file-text' fontSize='1.25rem' />
                    {locale === 'ar' ? 'يمكن اضافة فديوهات ' : 'Allowed videos  '}
                    <span className='text-main-color'>(youtube)</span>
                  </h2>
                </div>
              )}
            </div>
            <div className='mt-4 w-full'>
              <Controller
                name='note'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <Box sx={{ position: 'relative', width: '100%' }}>
                    <CustomTextField
                      fullWidth
                      value={value}
                      multiline
                      rows={4}
                      id='refer-note'
                      onChange={e => {
                        onChange(e.target.value) // Update value in the form state
                      }}
                      error={Boolean(errors.note)}
                      {...(errors.note && { helperText: errors.note.message })}
                      label={locale === 'ar' ? 'المحلاحظات' : 'Notes'}
                    />
                  </Box>
                )}
              />
            </div>
            <div className='mt-4 w-full'>
              <h2 className='mb-2 text-sm'>{locale === 'ar' ? 'الوصف' : 'Description'}</h2>
              <div className='w-full rounded-md'>
                <div className='w-full'>
                  <Editor
                    initialTemplateName={getValues().description}
                    type={'description'}
                    setValue={setValue}
                    trigger={trigger}
                    refresh={refreshEditor}
                  />
                </div>
              </div>
            </div>
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            justifyContent: 'center',
            mt: 4,
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <LoadingButton loading={loadingBtn} variant='contained' type='submit'>
            {typeof open !== 'boolean' ? (locale === 'ar' ? ' تعديل' : 'Edit') : locale === 'ar' ? ' اضافة' : 'Add'}
          </LoadingButton>
          <Button variant='tonal' color='secondary' onClick={close}>
            {locale === 'ar' ? 'الغاء' : 'Cancel'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
