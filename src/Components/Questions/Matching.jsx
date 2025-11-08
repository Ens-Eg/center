import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import ImageLoad from '../ImageLoad'
import { useIntl } from 'react-intl'
import AudioPlay from '../AudioPlay/AudioPlay'

function Matching({ data, answer, setAnswer, timeRef }) {
  const { messages } = useIntl()

  const from = data.from_.map((ele, i) => {
    const element = { data: ele }
    element.index = i

    return element
  })

  const to = data.to.map((ele, i) => {
    const element = { data: ele }
    element.index = i

    return element
  })

  const materialColors = [
    '#e57373',
    '#81c784',
    '#64b5f6',
    '#ffb74d',
    '#f06292',
    '#ba68c8',
    '#4fc3f7',
    '#ff8a65',
    '#9575cd',
    '#4db6ac',
    '#7986cb',
    '#aed581',
    '#4caf50',
    '#ffeb3b',
    '#ff80ab',
    '#ffca28',
    '#4dd0e1',
    '#8d6e63',
    '#81d4fa',
    '#dce775'
  ]

  const [matchingDataSelect, setMatchingDataSelect] = useState([])
  const [reFresh, setReFresh] = useState(0)
  useEffect(() => {
    const lastDAta = [...matchingDataSelect]

    const dataNew = matchingDataSelect.map((ele, i) => {
      ele.color = materialColors[i % 19]

      return ele
    })
    setMatchingDataSelect(dataNew)
    setAnswer([
      {
        findId: data.id,
        value: lastDAta.filter(ele => ele.to !== ''),
        time: `${timeRef.current.hours.toString().padStart(2, '0')}:${timeRef.current.minutes
          .toString()
          .padStart(2, '0')}:${timeRef.current.seconds.toString().padStart(2, '0')}`
      }
    ])
  }, [reFresh, setAnswer])
  
  const selectFrom = ele => {
    setReFresh(prev => prev + 1)
    if (matchingDataSelect.length === 0) {
      setMatchingDataSelect([{ from: ele, to: '' }])
    } else {
      let toEmpty = false
      matchingDataSelect.map(ele => {
        if (ele?.to === '') {
          toEmpty = true
        }
      })
      if (toEmpty) {
        const setData = [...matchingDataSelect]
        const filterData = setData.filter(data => data.to !== '')
        setMatchingDataSelect(filterData)
      } else {
        const setData = [...matchingDataSelect]
        const findData = setData.find(data => data.from.index === ele.index)
        if (findData) {
          const setData = [...matchingDataSelect]
          const filterData = setData.filter(data => data.from.index !== findData.from.index)
          setMatchingDataSelect(filterData)
        } else {
          setMatchingDataSelect([...matchingDataSelect, { from: ele, to: '' }])
        }
      }
    }
  }

  const selectTo = ele => {
    setReFresh(prev => prev + 1)

    if (matchingDataSelect.length !== 0) {
      const setTo = [...matchingDataSelect]
      setTo[setTo.length - 1].to = ele
      setMatchingDataSelect(setTo)
    } else {
      toast.error('select from first')
    }
  }

  return (
    <div className='pb-10 || pt-20 mt-auto mb-auto w-full relative'>
      <div className=''>
        <div className=''>
          {data.des && (
            <p className='mb-5'>
              <span className='text-[#03a9f4] capitalize || font-semibold '>{messages.Description}: </span>
              <span className='custom'>{data.des}</span>
            </p>
          )}
        </div>

        <div className='messageBox mb-3 || p-4 text-[20px] || font-semibold || text-[#03a9f4]'>
          {data.text ? (
            <div className='text-center'>{data.text}</div>
          ) : data.file &&
            (data.file.includes('.jpg') ||
              data.file.includes('.jpeg') ||
              data.file.includes('.png') ||
              data.file.includes('.gif')) ? (
            <div className=''>
              <div className='flex-1 ms-2  pe-4 || py-4 || select-none || cursor-pointer '>
                <ImageLoad
                  resize={{ width: 500, height: 300 }}
                  src={data.file}
                  alt={'hero'}
                  className='rounded-md || mx-auto || h-[calc(200px-16px*2)]  ||  object-cover'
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
        <h2>{messages.matchingTo}</h2>
      </div>
      <div className='overflow-auto'>
        <div className='w-full flex || gap-6 min-w-[600px] mt-5 ||  border-y-2 border-main-color'>
          <div className='w-full'>
            <h2 className='mb-3 ~~ mt-5'>{messages.from}</h2>
            {console.log(from, 'from', to, 'to')}
            {from.map((ele, i) => (
              <div
                key={i}
                className={`bg-sky-300/30 || relative px-4 ~~ py-3 ~~ mb-3 ~~  ~~ rounded-lg ~~ flex ~~  items-center ~~ gap-2 `}
              >
                {matchingDataSelect.find(ele => ele.from.index === i) && (
                  <div
                    style={{
                      background: matchingDataSelect.find(ele => ele.from.index === i)
                        ? `${matchingDataSelect.find(ele => ele.from.index === i)?.color}`
                        : ''
                    }}
                    onClick={() => selectFrom(ele, i)}
                    className='absolute || cursor-pointer inset-0 z-20 flex items-center justify-center  rounded-lg'
                  >
                    <div
                      style={{
                        color: matchingDataSelect.find(ele => ele.from.index === i)
                          ? `${matchingDataSelect.find(ele => ele.from.index === i)?.color}`
                          : ''
                      }}
                      className='bg-white  || w-[50px] || h-[50px] || rounded-full flex items-center justify-center shadow-xl shadow-black/50'
                    >
                      {matchingDataSelect.find(ele => ele.from.index === i).from.index + 1}
                    </div>
                  </div>
                )}
                <div
                  onClick={() => selectFrom(ele, i)}
                  className={`border-2 border-white || bg-white ~~ w-[25px] ~~ rounded-lg ~~ cursor-pointer || text-mainborder-main-color flex items-center justify-center `}
                >
                  {i + 1}
                </div>
                <div className='h-[150px]  || w-[calc(100%-20px-8px)] || relative shadow-lg   || overflow-hidden'>
                  {ele.data.includes('.jpg') ||
                  ele.data.includes('.jpeg') ||
                  ele.data.includes('.png') ||
                  ele.data.includes('.gif') ? (
                    <>
                      <ImageLoad
                        resize={{ width: 300, height: 300 }}
                        src={process.env.API_URL_IMAGE + ele.data}
                        className='w-[100%] h-[150px] || mx-auto  ||  object-cover'
                        alt={'hero'}
                      />
                    </>
                  ) : ele.data.includes('.mp3') ||
                    ele.data.includes('.wav') ||
                    ele.data.includes('.ogg') ||
                    ele.data.includes('.aac') ? (
                    <div className='w-full' style={{ direction: 'ltr' }}>
                      <AudioPlay src={process.env.API_URL_IMAGE + ele.data} />
                    </div>
                  ) : (
                    <div className='flex || items-center || justify-center || h-full'>{ele.data}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {console.log(process.env.API_URL_IMAGE)}
          <div className='w-[4.5px]  bg-mainborder-main-color'></div>
          <div className='w-full '>
            <h2 className='mb-3 ~~ mt-5'>{messages.to}</h2>
            {to.map((ele, i) => (
              <div
                key={i}
                style={{
                  background: matchingDataSelect.find(ele => ele.to.index === i)
                    ? `${matchingDataSelect.find(ele => ele.to.index === i)?.color}`
                    : ''
                }}
                className={`bg-sky-300/30 relative px-4 items-center ~~ py-3 ~~ mb-3 ~~  ~~ rounded-lg ~~ flex ~~  ~~ gap-2 `}
              >
                {matchingDataSelect.find(ele => ele.to.index === i) && (
                  <div
                    style={{
                      background: matchingDataSelect.find(ele => ele.to.index === i)
                        ? `${matchingDataSelect.find(ele => ele.to.index === i)?.color}`
                        : ''
                    }}
                    onClick={() => selectTo(ele)}
                    className='absolute || cursor-pointer inset-0 z-20 flex items-center justify-center rounded-lg'
                  >
                    <div
                      style={{
                        color: matchingDataSelect.find(ele => ele.to.index === i)
                          ? `${matchingDataSelect.find(ele => ele.to.index === i)?.color}`
                          : ''
                      }}
                      className='bg-white  || w-[50px] || h-[50px] || rounded-full flex items-center justify-center shadow-xl shadow-black/50'
                    >
                      {matchingDataSelect.find(ele => ele.to.index === i).from.index + 1}
                    </div>
                  </div>
                )}
                <div
                  onClick={() => selectTo(ele)}
                  className={`border-2 border-white || bg-white ~~ w-[25px] ~~  ~~ rounded-lg ~~ cursor-pointer || text-mainborder-main-color flex items-center justify-center `}
                >
                  {i + 1}
                </div>
                <div className='h-[150px] || w-[calc(100%-20px-8px)] || relative shadow-lg  flex items-center justify-center  || overflow-hidden'>
                  {ele.data.includes('.jpg') ||
                  ele.data.includes('.jpeg') ||
                  ele.data.includes('.png') ||
                  ele.data.includes('.gif') ? (
                    <>
                      <ImageLoad
                        resize={{ width: 300, height: 300 }}
                        src={process.env.API_URL_IMAGE + ele.data}
                        className='w-[100%] h-[150px] || mx-auto  ||  object-cover'
                        alt={'hero'}
                      />
                    </>
                  ) : ele.data.includes('.mp3') ||
                    ele.data.includes('.wav') ||
                    ele.data.includes('.ogg') ||
                    ele.data.includes('.aac') ? (
                    <div className='w-full' style={{ direction: 'ltr' }}>
                      <AudioPlay src={process.env.API_URL_IMAGE + ele.data} />
                    </div>
                  ) : (
                    <div className='flex || items-center || justify-center || h-full'>{ele.data}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Matching
