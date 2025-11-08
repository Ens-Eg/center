import { AiOutlinePlus } from 'react-icons/ai'
import * as yup from 'yup'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Skeleton,
  Typography
} from '@mui/material'
import { useIntl } from 'react-intl'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Collapse from '@kunukn/react-collapse'
import { IoClose } from 'react-icons/io5'
import { IoIosImages } from 'react-icons/io'
import { RiVoiceprintLine } from 'react-icons/ri'
import { LoadingButton } from '@mui/lab'
import { MdOutlineDelete } from 'react-icons/md'
import Image from 'next/image'
import { toast } from 'react-toastify'
import Head from 'next/head'
import AudioPlay from 'src/Components/AudioPlay/AudioPlay'
import CustomTextField from 'src/@core/components/mui/text-field'
import { axiosGet, axiosPost } from 'src/Components/axiosCall'
import Link from 'next/link'

function Select({ lessonView }) {
  const { locale } = useRouter()
  const { messages } = useIntl()
  const [lessonType, setLessonType] = useState('text')

  const handleChange = event => {
    setValue('select', [event.target.value])
    trigger('select')
  }

  const [dataFilter, setDataFilter] = useState([])
  const [loadingData, setLoadingData] = useState(false)

  const handleImageChangeNew = async event => {
    if (event.target.files[0]) {
      try {
        if (event.target.files[0] && event.target.files[0].size <= 5 * 1024 * 1024) {
          setValue('logo', event.target.files[0])
          setTimeout(() => {
            trigger('logo')
          }, 0)
        } else {
          toast.error(messages.sizeImg)
        }
        event.target.value = ''
      } catch (error) {}
    }
  }

  useEffect(() => {
    if (lessonView) {
      axiosGet(`structure/lessons/${lessonView}/`, locale).then(res => {
        if (res.status) {
          setDataFilter(res.results)
          setLoadingData(true)
        } else {
          router.push(`/${locale}/404`)
        }
      })
    }
  }, [lessonView])

  const [loading, setLoading] = useState(false)

  const description_schema = yup.object().shape({
    value: yup.string().required(messages.thisFiledIsRequired).max(255)
  })

  const schema = yup.object().shape({
    hour: yup.number(),
    minute: yup.number(),
    second: yup.number().required(messages.thisFiledIsRequired),
    typeQuestion: yup.string(),
    typeofAnswer: yup.string(),
    extra: yup.array().of(description_schema)
  })

  const defaultValues = {
    logo: false,
    desc: '',
    hour: 0,
    typeQuestion: 'single',
    select: [0],
    typeofAnswer: 'text',
    extra: [
      { text: '', file: null, value: '' },
      { text: '', file: null, value: '' }
    ],
    minute: 0,
    second: 0
  }

  const {
    control,
    setValue,
    trigger,
    getValues,
    setError,
    handleSubmit,

    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  })
  const router = useRouter()

  const onSubmit = data => {
    const dataSend = { ...data }
    dataSend.des = dataSend.desc
    typeof dataSend.logo === 'string' ? (dataSend.text = dataSend.logo) : (dataSend.file = dataSend.logo)
    if (!dataSend.text && !dataSend.file) {
      toast.error(
        locale === 'ar'
          ? 'من فضلك قم باضافة صوره او ملف صوت او نص السؤل'
          : 'Please add an image, audio file, or text for the question'
      )

      return
    }
    delete dataSend.desc
    delete dataSend.logo
    delete dataSend.typeofAnswer
    dataSend.type = dataSend.typeQuestion
    dataSend.extra = dataSend.extra.map(ele => {
      const filter = { ...ele }
      filter.file === '' && delete filter.file
      filter.text === '' && delete filter.text
      filter.correct = false
      delete filter.value

      return filter
    })
    if (dataSend.typeQuestion === 'single') {
      const selectFind = dataSend.extra.find((ele, i) => +i === +dataSend.select[0])
      selectFind.correct = true
    } else {
      dataSend.extra = dataSend.extra.map((ele, i) => {
        const filter = { ...ele }
        if (dataSend.select.includes(i)) {
          filter.correct = true
        }

        return filter
      })
    }
    delete dataSend.select
    dataSend.time = `${dataSend.hour}:${dataSend.minute}:${dataSend.second}`
    dataSend.answers = dataSend.extra
    delete dataSend.extra
    delete dataSend.typeQuestion
    delete dataSend.hour
    delete dataSend.minute
    delete dataSend.second
    dataSend.lesson = lessonView

    setLoading(true)

    axiosPost('structure/questions/', locale, dataSend, true)
      .then(listUP => {
        if (listUP.status) {
          toast.success(locale === 'ar' ? 'تم الاضافة بنجاح' : 'Added Successfully')
          reset()
          setLessonType('text')
          setLoadingData(false)
          router.push(`/${locale}/setting/lessons/*${lessonView}`)
        }
      })
      .finally(_ => {
        setLoading(false)
      })
  }
  const [loadingSave, setLoadingSave] = useState(false)

  return (
    <div>
      <Head>
        <title>{`${locale === 'ar' ? 'اختيار متعدد/فردي' : 'Multiple Choice/Response'} | ${messages.title}`}</title>
      </Head>
      {loadingData ? (
        <>
          <Breadcrumbs aria-label='breadcrumb' className='!mb-3'>
            <Link underline='hover'  className='!text-main-color' href={`/${locale}/setting/lessons`}>
              {locale === 'ar' ? 'الدروس' : 'Lessons'}
            </Link>
            <Link
              underline='hover'
              className='!text-main-color'
              href={`/${locale}/setting/lessons/*${lessonView}`}
            >
              {!loadingData ? (
                <Skeleton variant='text' width={100} height={20} sx={{ fontSize: '1rem' }} />
              ) : (
                dataFilter.title
              )}
            </Link>

            <Typography sx={{ color: 'text.primary' }}>
              {locale === 'ar' ? 'أختياري متعدد او فردي' : 'Multiple Choice-Multiple Response'}
            </Typography>
          </Breadcrumbs>
          <Card className='w-[100%]  mb-5 py-4 px-4'>
            <div className='flex || items-center || gap-5 || justify-between || ةف'>
              <h2 className='flex ~~ items-center ~~ gap-2'>
                <span className='text-mainColor || text-lg || uppercase'>{dataFilter.title}</span>
              </h2>
            </div>
            <div className='mt-3 || mb-5 || flex || justify-start'>
              <h2 className='flex ~~ items-center ~~ gap-2'>
                <span className='text-mainColor || text-lg || uppercase'>
                  {locale === 'ar' ? 'أختياري متعدد او فردي' : 'Multiple Choice/Multiple Response'}
                </span>
              </h2>
            </div>
            <form className='w-full' onSubmit={handleSubmit(onSubmit)}>
              <div className=' border-b-2 border-[#707070]/50 '>
                <div className='flex || scrollStyle || overflow-x-auto || -mb-[2.5px]'>
                  <div
                    onClick={() => {
                      setLessonType('text')

                      setValue('logo', false)
                      setTimeout(() => {
                        trigger('logo')
                      }, 0)
                    }}
                    className={`px-10 || py-2 || whitespace-nowrap  border-b-4 || cursor-pointer || duration-300 || transition-all || || || ${
                      lessonType === 'text'
                        ? '|| bg-main-color || text-white || text-mainColor || border-b-4 || border-mainColor'
                        : '   || hover:bg-mainColor/20 || border-transparent  || hover:text-mainColor || duration-300 || hover:border-mainColor '
                    }`}
                  >
                    {locale === 'ar' ? 'نص' : 'Text'}
                  </div>{' '}
                  <div className='flex w-[2px] || items-center || justify-center || || relative || z-10'>
                    <div className='w-full || h-[30px] || bg-[#707070]/50 || -ms-1'></div>
                  </div>
                  <div
                    onClick={() => {
                      setLessonType('image')

                      setValue('logo', false)
                      setTimeout(() => {
                        trigger('logo')
                      }, 0)
                    }}
                    className={`px-10 || py-2  whitespace-nowrap border-b-4 || cursor-pointer || duration-300 || transition-all || || || ${
                      lessonType === 'image'
                        ? '|| bg-main-color || text-white || text-mainColor || border-b-4 || border-mainColor'
                        : '   || border-transparent   || hover:bg-mainColor/20 || hover:text-mainColor || duration-300 || hover:border-mainColor '
                    }`}
                  >
                    {locale === 'ar' ? 'صورة' : 'Image'}
                  </div>
                  <div className='flex w-[2px] || items-center || justify-center || || relative || z-10 '>
                    <div className='w-full || h-[30px] || bg-[#707070]/50 || -ms-1'></div>
                  </div>
                  <div
                    onClick={() => {
                      setLessonType('voice')
                      setValue('logo', false)
                      setTimeout(() => {
                        trigger('logo')
                      }, 0)
                    }}
                    className={`px-10 || py-2  whitespace-nowrap border-b-4 || cursor-pointer || duration-300 || transition-all || || || ${
                      lessonType === 'voice'
                        ? '|| bg-main-color || text-white || text-mainColor || border-b-4 || border-mainColor'
                        : '   || hover:bg-mainColor/20 || border-transparent  || hover:text-mainColor || duration-300 || hover:border-mainColor '
                    }`}
                  >
                    {locale === 'ar' ? 'صوت' : 'Voice'}
                  </div>
                </div>
              </div>
              <div className='min-h-[200px]'>
                <Collapse
                  style={{ width: '100%' }}
                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(lessonType === 'image')}
                >
                  <div className='relative || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                    <div className='absolute || inset-0'>
                      <Collapse
                        style={{ width: '100%' }}
                        transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                        isOpen={Boolean(getValues().logo)}
                      >
                        <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                          <IoClose
                            onClick={() => {
                              setValue('logo', false)
                              setTimeout(() => {
                                trigger('logo')
                              }, 0)
                            }}
                          />
                        </span>
                        <div className='h-[200px] || w-full || overflow-hidden'>
                          {getValues().logo && lessonType === 'image' && (
                            <Image
                              src={URL?.createObjectURL(getValues().logo)}
                              width={0}
                              height={0}
                              className='w-full || h-full || object-contain || removeBg'
                              sizes='100vw'
                              alt={'Image'}
                            />
                          )}
                        </div>
                      </Collapse>
                    </div>
                    <Collapse
                      style={{ width: '100%' }}
                      transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                      isOpen={Boolean(!getValues().logo)}
                    >
                      <div className='text-mainColor'>
                        <IoIosImages className='mx-auto text-4xl' />

                        <h2>{locale === 'ar' ? 'اختر الصورة' : 'Select Image'}</h2>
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
                          accept='image/png, image/jpg, image/jpeg'
                        />
                      </div>
                    </div>
                  </div>
                </Collapse>
                <Collapse
                  style={{ width: '100%' }}
                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(lessonType === 'text')}
                >
                  <div className='relative || px-4 || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                    <Controller
                      name='logo'
                      control={control}
                      rules={{ required: true }}
                      render={({ field: { value, onChange } }) => (
                        <CustomTextField
                          value={value ? value : ''}
                          type='text'
                          fullWidth
                          onChange={onChange}
                          placeholder={locale === 'ar' ? 'عنوان السؤال' : 'Title Of Question'}
                        />
                      )}
                    />
                  </div>
                </Collapse>

                <Collapse
                  style={{ width: '100%' }}
                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                  isOpen={Boolean(lessonType === 'voice')}
                >
                  <div className='relative || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                    <div className='absolute || inset-0'>
                      <Collapse
                        style={{ width: '100%' }}
                        transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                        isOpen={Boolean(getValues().logo)}
                      >
                        <span className='text-2xl z-30 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                          <IoClose
                            onClick={() => {
                              setValue('logo', false)
                              setTimeout(() => {
                                trigger('logo')
                              }, 0)
                            }}
                          />
                        </span>
                        <div className='h-[200px] ||  || flex || items-center || justify-center || w-full || overflow-hidden'>
                          {getValues().logo && lessonType === 'voice' && (
                            <div className=' relative || w-full || px-5 z-20' style={{ direction: 'ltr' }}>
                              <AudioPlay muted src={URL?.createObjectURL(getValues().logo)} />
                            </div>
                          )}
                        </div>
                      </Collapse>
                    </div>
                    <Collapse
                      style={{ width: '100%' }}
                      transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                      isOpen={Boolean(!getValues().logo)}
                    >
                      <div className='text-mainColor'>
                        <RiVoiceprintLine className='mx-auto text-4xl' />
                        <h2>{locale === 'ar' ? 'اختر الصوت' : 'Select Voice'}</h2>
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
                          accept='audio/*'
                        />
                      </div>
                    </div>
                  </div>
                </Collapse>

                <div className=' || mt-5 |'>
                  <h2 className='text-sm || text-mainColor || capitalize || '>
                    {locale === 'ar' ? 'الوصف' : 'Description'}
                  </h2>
                  {console.log(getValues().desc)}
                  <CustomTextField
                    fullWidth
                    multiline
                    rows={4}
                    defaultValue={getValues().desc}
                    onBlur={e => {
                      setValue('desc', e.target.value)
                      trigger('desc')
                    }}
                  />
                </div>
                <div className='grid gap-5 my-3 md:grid-cols-2'>
                  <label className='flex flex-col || gap-1  ||  || mt-5'>
                    <h2 className='text-sm || text-mainColor || capitalize || '>
                      {locale === 'ar' ? 'نوع السؤال' : 'The Type Of Question'}
                    </h2>
                    <CustomTextField
                      fullWidth
                      select
                      value={getValues('typeQuestion')}
                      onChange={e => {
                        setValue('typeQuestion', e.target.value)
                        setValue('select', [0])

                        trigger('select')
                        trigger('typeQuestion')
                      }}
                      className='outline-none min-w-[120px] capitalize border || text-mainColor || text-sm border-mainColor/50 rounded-md  py-1  px-2'
                    >
                      <MenuItem value='single' className='capitalize'>
                        {locale === 'ar' ? 'فردي' : 'Single'}
                      </MenuItem>
                      <MenuItem value='multiply' className='capitalize'>
                        {locale === 'ar' ? 'متعدد' : 'Multiply'}
                      </MenuItem>
                    </CustomTextField>
                  </label>
                  <label className='flex flex-col || gap-1  ||  || mt-5'>
                    <h2 className='text-sm || text-mainColor || capitalize || '>
                      {locale === 'ar' ? 'نوع الاجابة' : 'The Type Of Answers'}
                    </h2>
                    <CustomTextField
                      fullWidth
                      select
                      value={getValues('typeofAnswer')}
                      onChange={e => {
                        setValue('typeofAnswer', e.target.value)
                        setValue('extra', [
                          { text: '', file: '', value: '' },
                          { text: '', file: '', value: '' }
                        ])
                        setValue('select', [0])

                        trigger('extra')
                        trigger('typeofAnswer')
                      }}
                      className='outline-none min-w-[120px] capitalize border || text-mainColor || text-sm border-mainColor/50 rounded-md  py-1  px-2'
                    >
                      <MenuItem value='text' className='capitalize'>
                        {locale === 'ar' ? 'نص' : 'Text'}
                      </MenuItem>
                      <MenuItem value='image' className='capitalize'>
                        {locale === 'ar' ? 'صورة' : 'Image'}
                      </MenuItem>
                      <MenuItem value='voice' className='capitalize'>
                        {locale === 'ar' ? 'صوت' : 'Voice'}
                      </MenuItem>
                    </CustomTextField>
                  </label>
                </div>
                {loadingSave ? (
                  <div className='flex || items-center || py-5 || justify-center || mt-5'>
                    <CircularProgress />
                  </div>
                ) : (
                  <FormControl className='w-full' component='fieldset'>
                    {getValues().typeQuestion === 'single' ? (
                      <RadioGroup
                        name='use-radio-group'
                        value={getValues().select[0]}
                        onChange={handleChange}
                        className='!w-full controlLableWidth'
                      >
                        {getValues().extra.map((ele, i) => (
                          <FormControlLabel
                            value={i}
                            key={i}
                            className=' !m-0 !p-0 !w-full  controlLableWidth || !mt-2 '
                            label={
                              <div className='w-full'>
                                <div className='flex || gap-3 || items-center !w-full '>
                                  {getValues('typeofAnswer') === 'text' && (
                                    <>
                                      <CustomTextField
                                        placeholder={messages.Answers}
                                        error={Boolean(errors.extra ? errors.extra[i]?.value : false)}
                                        defaultValue={getValues('extra')[i].text}
                                        fullWidth
                                        onBlur={e => {
                                          setValue(`extra[${i}].text`, e.target.value)
                                          setValue(`extra[${i}].value`, e.target.value)
                                          setTimeout(() => {
                                            trigger(`extra[${i}].text`)
                                            trigger(`extra[${i}].value`)
                                          }, 100)
                                        }}
                                        id='icons-start-adornment'
                                      />
                                    </>
                                  )}
                                  {getValues('typeofAnswer') === 'image' && (
                                    <div className='relative w-full || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                                      <div className='absolute || inset-0'>
                                        <Collapse
                                          style={{ width: '100%' }}
                                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                                          isOpen={Boolean(getValues('extra')[i].file)}
                                        >
                                          <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                                            <IoClose
                                              onClick={() => {
                                                setValue(`extra[${i}].file`, false)
                                                setValue(`extra[${i}].value`, false)
                                                setTimeout(() => {
                                                  trigger(`extra[${i}].file`)
                                                  trigger(`extra[${i}].value`)
                                                }, 100)
                                              }}
                                            />
                                          </span>
                                          <div className='h-[200px] || w-full || overflow-hidden'>
                                            {getValues('extra')[i].file && (
                                              <Image
                                                src={URL?.createObjectURL(getValues('extra')[i].file)}
                                                width={0}
                                                height={0}
                                                className='w-full || h-full || object-contain || removeBg'
                                                sizes='100vw'
                                                alt={'Image'}
                                              />
                                            )}
                                          </div>
                                        </Collapse>
                                      </div>
                                      <Collapse
                                        style={{ width: '100%' }}
                                        transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                                        isOpen={Boolean(!getValues('extra')[i].file)}
                                      >
                                        <div className='text-mainColor'>
                                          <IoIosImages className='mx-auto text-4xl' />

                                          <h2>{messages.selectImage}</h2>
                                        </div>
                                      </Collapse>

                                      <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                                        <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                                          <input
                                            style={{ cursor: 'pointer' }}
                                            name='file'
                                            className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                                            type='file'
                                            onChange={event => {
                                              if (event.target.files[0]) {
                                                try {
                                                  if (
                                                    event.target.files[0] &&
                                                    event.target.files[0].size <= 5 * 1024 * 1024
                                                  ) {
                                                    setValue(`extra[${i}].file`, event.target.files[0])
                                                    setValue(`extra[${i}].value`, event.target.files[0])
                                                    setTimeout(() => {
                                                      trigger(`extra[${i}].file`)
                                                      trigger(`extra[${i}].value`)
                                                    }, 100)
                                                  } else {
                                                    toast.error(messages.sizeImg)
                                                  }
                                                  event.target.value = ''
                                                } catch (error) {}
                                              }
                                            }}
                                            accept='image/png, image/jpg, image/jpeg'
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {getValues('typeofAnswer') === 'voice' && (
                                    <div className='relative w-full || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                                      <div className='absolute || inset-0'>
                                        <Collapse
                                          style={{ width: '100%' }}
                                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                                          isOpen={Boolean(getValues('extra')[i].file)}
                                        >
                                          <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                                            <IoClose
                                              onClick={() => {
                                                setValue(`extra[${i}].file`, false)
                                                setValue(`extra[${i}].value`, false)
                                                setTimeout(() => {
                                                  trigger(`extra[${i}].file`)
                                                  trigger(`extra[${i}].value`)
                                                }, 100)
                                              }}
                                            />
                                          </span>
                                          <div className='h-[200px] || w-full || overflow-hidden'>
                                            {getValues('extra')[i].file && (
                                              <div
                                                className=' relative h-full flex items-center justify-center || w-full || px-5 z-20'
                                                style={{ direction: 'ltr' }}
                                              >
                                                <div className='w-full'>
                                                  <AudioPlay
                                                    muted
                                                    cla
                                                    src={URL?.createObjectURL(getValues('extra')[i].file)}
                                                  />
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </Collapse>
                                      </div>
                                      <Collapse
                                        style={{ width: '100%' }}
                                        transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                                        isOpen={Boolean(!getValues('extra')[i].file)}
                                      >
                                        <div className='text-mainColor'>
                                          <RiVoiceprintLine className='mx-auto text-4xl' />
                                          <h2>{messages.selectVoice}</h2>
                                        </div>
                                      </Collapse>

                                      <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                                        <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                                          <input
                                            style={{ cursor: 'pointer' }}
                                            name='file'
                                            className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                                            type='file'
                                            onChange={event => {
                                              if (event.target.files[0]) {
                                                try {
                                                  const selectedFile = event.target.files[0]
                                                  const fileSizeLimit = 5 * 1024 * 1024 // 5 MB
                                                  const allowedFileTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3'] // Add more audio MIME types if needed

                                                  // Check file size
                                                  if (selectedFile.size <= fileSizeLimit) {
                                                    // Check file type
                                                    if (allowedFileTypes.includes(selectedFile.type)) {
                                                      setValue(`extra[${i}].file`, selectedFile)
                                                      setValue(`extra[${i}].value`, selectedFile)
                                                      setTimeout(() => {
                                                        trigger(`extra[${i}].file`)
                                                        trigger(`extra[${i}].value`)
                                                      }, 100)
                                                    } else {
                                                      toast.error('Please select an audio file.')
                                                    }
                                                  } else {
                                                    toast.error('File size exceeds the limit.')
                                                  }

                                                  // Clear the file input
                                                  event.target.value = ''
                                                } catch (error) {
                                                  console.error('Error handling file upload:', error)
                                                }
                                              }
                                            }}
                                            accept='audio/*'
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  <Button
                                    disabled={getValues().extra.length <= 2}
                                    onClick={() => {
                                      setLoadingSave(true)
                                      const filterData = getValues().extra.filter((_, ind) => ind !== i)
                                      setValue('extra', filterData)
                                      trigger('extra')
                                      setTimeout(() => {
                                        setLoadingSave(false)
                                      }, 1000)
                                    }}
                                    variant='contained'
                                    color='error'
                                    className={` !flex ||  !items-center || !justify-center ||  !px-0 || !py-0 ||  !min-w-0 !w-[35px] || !rounded-full !h-[35px]`}
                                  >
                                    <MdOutlineDelete />
                                  </Button>
                                </div>
                                <Collapse
                                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                                  isOpen={Boolean(Boolean(errors.extra ? errors.extra[i]?.value : false))}
                                >
                                  <h2 className='helperText'>{errors.extra && errors?.extra[i]?.value?.message}</h2>
                                </Collapse>
                              </div>
                            }
                            control={<Radio />}
                          />
                        ))}
                      </RadioGroup>
                    ) : (
                      <FormGroup>
                        {getValues().extra.map((ele, i) => (
                          <FormControlLabel
                            value={i}
                            key={i}
                            className=' !m-0 !p-0 w-full controlLableWidth || !mt-2'
                            label={
                              <div className='w-full'>
                                <div className='flex || gap-3 || items-center'>
                                  {getValues('typeofAnswer') === 'text' && (
                                    <>
                                      <CustomTextField
                                        placeholder={messages.Answers}
                                        error={Boolean(errors.extra ? errors.extra[i]?.value : false)}
                                        value={getValues('extra')[i].text}
                                        fullWidth
                                        onChange={e => {
                                          setValue(`extra[${i}].text`, e.target.value)
                                          setValue(`extra[${i}].value`, e.target.value)
                                          setTimeout(() => {
                                            trigger(`extra[${i}].text`)
                                            trigger(`extra[${i}].value`)
                                          }, 100)
                                        }}
                                        id='icons-start-adornment'
                                      />
                                    </>
                                  )}
                                  {getValues('typeofAnswer') === 'image' && (
                                    <div className='relative w-full || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                                      <div className='absolute || inset-0'>
                                        <Collapse
                                          style={{ width: '100%' }}
                                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                                          isOpen={Boolean(getValues('extra')[i].file)}
                                        >
                                          <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                                            <IoClose
                                              onClick={() => {
                                                setValue(`extra[${i}].file`, false)
                                                setValue(`extra[${i}].value`, false)
                                                setTimeout(() => {
                                                  trigger(`extra[${i}].file`)
                                                  trigger(`extra[${i}].value`)
                                                }, 100)
                                              }}
                                            />
                                          </span>
                                          <div className='h-[200px] || w-full || overflow-hidden'>
                                            {getValues('extra')[i].file && (
                                              <Image
                                                src={URL?.createObjectURL(getValues('extra')[i].file)}
                                                width={0}
                                                height={0}
                                                className='w-full || h-full || object-contain || removeBg'
                                                sizes='100vw'
                                                alt={'Image'}
                                              />
                                            )}
                                          </div>
                                        </Collapse>
                                      </div>
                                      <Collapse
                                        style={{ width: '100%' }}
                                        transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                                        isOpen={Boolean(!getValues('extra')[i].file)}
                                      >
                                        <div className='text-mainColor'>
                                          <IoIosImages className='mx-auto text-4xl' />

                                          <h2>{messages.selectImage}</h2>
                                        </div>
                                      </Collapse>

                                      <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                                        <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                                          <input
                                            style={{ cursor: 'pointer' }}
                                            name='file'
                                            className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                                            type='file'
                                            onChange={event => {
                                              if (event.target.files[0]) {
                                                try {
                                                  if (
                                                    event.target.files[0] &&
                                                    event.target.files[0].size <= 5 * 1024 * 1024
                                                  ) {
                                                    setValue(`extra[${i}].file`, event.target.files[0])
                                                    setValue(`extra[${i}].value`, event.target.files[0])
                                                    setTimeout(() => {
                                                      trigger(`extra[${i}].file`)
                                                      trigger(`extra[${i}].value`)
                                                    }, 100)
                                                  } else {
                                                    toast.error(messages.sizeImg)
                                                  }
                                                  event.target.value = ''
                                                } catch (error) {}
                                              }
                                            }}
                                            accept='image/png, image/jpg, image/jpeg'
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {getValues('typeofAnswer') === 'voice' && (
                                    <div className='relative w-full || text-center || h-[200px] || bg-mainColor/20 || hover:bg-mainColor/30 || duration-300 || flex || items-center || justify-center'>
                                      <div className='absolute || inset-0'>
                                        <Collapse
                                          style={{ width: '100%' }}
                                          transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                                          isOpen={Boolean(getValues('extra')[i].file)}
                                        >
                                          <span className='text-2xl z-20 || cursor-pointer flex hover:bg-gray-100 || duration-300 text-[#5B5454]/70 || bg-white || w-[30px] || h-[30px] || rounded-full || items-center || justify-center || absolute || top-[10px]  right-[10px]'>
                                            <IoClose
                                              onClick={() => {
                                                setValue(`extra[${i}].file`, false)
                                                setValue(`extra[${i}].value`, false)
                                                setTimeout(() => {
                                                  trigger(`extra[${i}].file`)
                                                  trigger(`extra[${i}].value`)
                                                }, 100)
                                              }}
                                            />
                                          </span>
                                          <div className='h-[200px] || w-full || overflow-hidden'>
                                            {getValues('extra')[i].file && (
                                              <div
                                                className=' relative h-full flex items-center justify-center || w-full || px-5 z-20'
                                                style={{ direction: 'ltr' }}
                                              >
                                                <div className='w-full'>
                                                  <AudioPlay
                                                    muted
                                                    cla
                                                    src={URL?.createObjectURL(getValues('extra')[i].file)}
                                                  />
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </Collapse>
                                      </div>
                                      <Collapse
                                        style={{ width: '100%' }}
                                        transition={`height  300ms cubic-bezier(.4, 0, .2, 1)`}
                                        isOpen={Boolean(!getValues('extra')[i].file)}
                                      >
                                        <div className='text-mainColor'>
                                          <RiVoiceprintLine className='mx-auto text-4xl' />
                                          <h2>{messages.selectVoice}</h2>
                                        </div>
                                      </Collapse>

                                      <div className='transition-colors || duration-300 || cursor-pointer ||| absolute inset-0 flex justify-center  items-center text-white'>
                                        <div className='flex items-center gap-5 flex-wrap || absolute z-10 || cursor-pointer inset-0'>
                                          <input
                                            style={{ cursor: 'pointer' }}
                                            name='file'
                                            className='text-[0px] w-full h-full rounded-full opacity-0 || cursor-pointer'
                                            type='file'
                                            onChange={event => {
                                              if (event.target.files[0]) {
                                                try {
                                                  const selectedFile = event.target.files[0]
                                                  const fileSizeLimit = 5 * 1024 * 1024 // 5 MB
                                                  const allowedFileTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3'] // Add more audio MIME types if needed

                                                  // Check file size
                                                  if (selectedFile.size <= fileSizeLimit) {
                                                    // Check file type
                                                    if (allowedFileTypes.includes(selectedFile.type)) {
                                                      setValue(`extra[${i}].file`, selectedFile)
                                                      setValue(`extra[${i}].value`, selectedFile)
                                                      setTimeout(() => {
                                                        trigger(`extra[${i}].file`)
                                                        trigger(`extra[${i}].value`)
                                                      }, 100)
                                                    } else {
                                                      toast.error('Please select an audio file.')
                                                    }
                                                  } else {
                                                    toast.error('File size exceeds the limit.')
                                                  }

                                                  // Clear the file input
                                                  event.target.value = ''
                                                } catch (error) {
                                                  console.error('Error handling file upload:', error)
                                                }
                                              }
                                            }}
                                            accept='audio/*'
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  <Button
                                    disabled={getValues().extra.length <= 2}
                                    onClick={() => {
                                      setLoadingSave(true)
                                      const filterData = getValues().extra.filter((_, ind) => ind !== i)
                                      setValue('extra', filterData)
                                      setValue('select', [0])
                                      trigger('select')
                                      trigger('extra')
                                      setTimeout(() => {
                                        setLoadingSave(false)
                                      }, 1000)
                                    }}
                                    variant='contained'
                                    color='error'
                                    className={` !flex  !items-center || !justify-center ||  !px-0 || !py-0 ||  !min-w-0 !w-[35px] || !rounded-full !h-[35px]`}
                                  >
                                    <MdOutlineDelete />
                                  </Button>
                                </div>
                                <Collapse
                                  transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`}
                                  isOpen={Boolean(Boolean(errors.extra ? errors.extra[i]?.value : false))}
                                >
                                  <h2 className='helperText'>{errors.extra && errors?.extra[i]?.value?.message}</h2>
                                </Collapse>
                              </div>
                            }
                            control={
                              <Checkbox
                                checked={getValues('select').includes(i)}
                                onChange={e => {
                                  const FindData = getValues('select').find(ele => +ele == +e.target.value)
                                  if (FindData !== undefined) {
                                    const filterDAta = getValues('select').filter(ele => +ele !== +e.target.value)
                                    setValue('select', filterDAta)
                                    trigger('select')
                                  } else {
                                    setValue('select', [...getValues('select'), +e.target.value])
                                    trigger('select')
                                  }
                                }}
                              />
                            }
                          />
                        ))}
                      </FormGroup>
                    )}
                  </FormControl>
                )}
                <div className='flex || items-center || mt-2 justify-center'>
                  <Button
                    onClick={() => {
                      setLoadingSave(true)
                      setValue('extra', [...getValues().extra, { text: '', file: '', value: '' }])
                      trigger('extra')
                      setTimeout(() => {
                        setLoadingSave(false)
                      }, 1000)
                    }}
                    variant='contained'
                  >
                    <AiOutlinePlus className='text-xl' />
                    <span>{locale === 'ar' ? 'اضافة اجابة اخري' : 'Add New Answer'}</span>
                  </Button>
                </div>

                <p className='mt-4 || text-xl || text-mainColor || mb-0.5'>{locale === 'ar' ? 'الوقت' : 'Time'}</p>
                <Controller
                  name='hour'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <div>
                      <CustomTextField
                        value={value}
                        fullWidth
                        type={'number'}
                        onChange={e => {
                          if (+e.target.value > 23) {
                            setValue('hour', 23)
                          } else if (+e.target.value < 0) {
                            setValue('hour', 0)
                          } else {
                            setValue('hour', +e.target.value)
                          }
                          trigger('hour')
                        }}
                        id='icons-start-adornment'
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>{locale === 'ar' ? 'الساعة' : 'Hour'}</InputAdornment>
                          )
                        }}
                      />
                    </div>
                  )}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.hour)}>
                  <h2 className='helperText homeHelper'>{errors?.hour?.message}</h2>
                </Collapse>
                <Controller
                  name='minute'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <div className='mt-5'>
                      <CustomTextField
                        value={value}
                        type={'number'}
                        fullWidth
                        onChange={e => {
                          if (+e.target.value > 59) {
                            setValue('minute', 59)
                          } else if (+e.target.value < 0) {
                            setValue('minute', 0)
                          } else {
                            setValue('minute', +e.target.value)
                          }
                          trigger('minute')
                        }}
                        id='icons-start-adornment'
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>{locale === 'ar' ? 'الدقيقة' : 'Minute'}</InputAdornment>
                          )
                        }}
                      />
                    </div>
                  )}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.minute)}>
                  <h2 className='helperText homeHelper'>{errors?.minute?.message}</h2>
                </Collapse>
                <Controller
                  name='second'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <div className='mt-5'>
                      <CustomTextField
                        value={value}
                        type='number'
                        fullWidth
                        onChange={e => {
                          if (+e.target.value > 59) {
                            setValue('second', 59)
                          } else if (+e.target.value < 0) {
                            setValue('second', 0)
                          } else {
                            setValue('second', +e.target.value)
                          }
                          trigger('second')
                        }}
                        id='icons-start-adornment'
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>{locale === 'ar' ? 'الثانية' : 'Second'}</InputAdornment>
                          )
                        }}
                      />
                    </div>
                  )}
                />
                <Collapse transition={`height 300ms cubic-bezier(.4, 0, .2, 1)`} isOpen={Boolean(errors?.second)}>
                  <h2 className='helperText homeHelper'>{errors?.second?.message}</h2>
                </Collapse>

                <Box
                  className={'mt-10'}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'end',
                    px: 4,
                    py: 2,
                    gap: 2
                  }}
                >
                  <LoadingButton loading={loading} type='submit' variant='contained'>
                    {locale === 'ar' ? 'حفظ' : 'Save'}
                  </LoadingButton>
                </Box>
              </div>
            </form>
          </Card>
        </>
      ) : (
        <div className=''>
          <div className='flex || flex-wrap || gap-3 || justify-between'>
            <Skeleton variant='rectangular' width={150} height={40} />
            <Skeleton variant='rectangular' width={150} height={40} />
          </div>
          <div className='flex || justify-end || mt-5'>
            <Skeleton variant='rectangular' width={150} height={40} />
          </div>
          <div className='mt-5'>
            <Skeleton variant='rectangular' width={'100%'} height={300} />
          </div>
          <div className='mt-3 || text-center || flex || flex-col || gap-1 || items-center'>
            <Skeleton variant='rectangular' width={'50%'} height={20} />
            <Skeleton variant='rectangular' width={'60%'} height={20} />
            <Skeleton variant='rectangular' width={'70%'} height={20} />
            <Skeleton variant='rectangular' width={'80%'} height={20} />
            <Skeleton variant='rectangular' width={'90%'} height={20} />
            <Skeleton variant='rectangular' width={'100%'} height={20} />
          </div>
        </div>
      )}
    </div>
  )
}

export default Select

export async function getServerSideProps(context) {
  const query = context.query
  if (!query.lessonView) {
    return {
      notFound: true
    }
  }

  return {
    props: { lessonView: query.lessonView }
  }
}
