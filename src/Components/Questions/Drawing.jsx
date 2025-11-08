import { Button } from '@mui/material'
import { useEffect, useRef } from 'react'
import { MdOutlineZoomOutMap } from 'react-icons/md'
import { useIntl } from 'react-intl'
import SignaturePad from 'react-signature-canvas'
import ImageLoad from '../ImageLoad'
import AudioPlay from '../AudioPlay/AudioPlay'

function Drawing({ data, answer, setAnswer, setOpenImg, timeRef }) {
  const { messages, locale } = useIntl()
  const sigCanvas = useRef({})

  const clear = () => sigCanvas.current.clear()

  useEffect(() => {
    const setOut = setInterval(() => {
      setAnswer([
        {
          findId: data.id,
          value: [{ ind: 0, value: sigCanvas.current.getTrimmedCanvas().toDataURL('image/png') }],
          time: `${timeRef.current.hours.toString().padStart(2, '0')}:${timeRef.current.minutes
            .toString()
            .padStart(2, '0')}:${timeRef.current.seconds.toString().padStart(2, '0')}`
        }
      ])
    }, 1000)

    return () => clearInterval(setOut)
  }, [])

  return (
    <div>
      {data && (
        <div className='mt-5'>
          <div className=''>
            {data.des && (
              <p className='mb-5'>
                <span className='text-[#03a9f4] capitalize || font-semibold '>{messages.Description}: </span>
                <span className='custom'>{data.des}</span>
              </p>
            )}
          </div>

          <div className='messageBox || p-4 text-[20px] || font-semibold || text-[#03a9f4]'>
            {data.text ? (
              data.text
            ) : data.file &&
              (data.file.includes('.jpg') ||
                data.file.includes('.jpeg') ||
                data.file.includes('.png') ||
                data.file.includes('.gif')) ? (
              <div className=''>
                <Button
                  onClick={() => {
                    setOpenImg(data.file)
                  }}
                  variant='contained'
                >
                  <MdOutlineZoomOutMap className='text-2xl' />
                </Button>
                <div className='flex-1 pe-4 || py-4 || select-none || cursor-pointer '>
                  <ImageLoad
                    src={data.file}
                    className=' rounded-md || mx-auto || !h-[calc(200px-16px*2)]  ||  !object-cover'
                    effect='blur'
                    alt={'answer'}
                  />
                </div>
              </div>
            ) : (
              <div className=''>
                <div className='w-full' style={{ direction: 'ltr' }}>
                  <AudioPlay src={data.file} />
                </div>
              </div>
            )}
          </div>

          <div style={{ color: 'rgba(0,0,0,.6)' }} className='py-4 text-[16px] || font-semibold'>
            {messages.AnswerTheQuestion}
          </div>
          <div className=' rounded-md overflow-hidden'>
            <>
              <SignaturePad
                ref={sigCanvas}
                canvasProps={{
                  className: 'signatureCanvas'
                }}
              />
              {/* Button to trigger save canvas image */}
            </>
          </div>
          <div className='flex || items-center || justify-center'>
            <Button variant='contained' color='error' className='!mb-10 !mt-4 || ' onClick={clear}>
              {locale === 'ar' ? 'مسح' : 'Clear'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Drawing
