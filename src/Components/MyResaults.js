import { useIntl } from 'react-intl'
import CounterUp from './elements/CounterUp'
import { FaCheck } from 'react-icons/fa'
import { IoClose } from 'react-icons/io5'
import { IoMdTime } from 'react-icons/io'

export default function MyResaults({ num }) {
  const { locale } = useIntl()

  console.log(num)

  return (
    <>
      <section className='achievement-section-2 fix section-bg-2'>
        <div className='container'>
          <div className='achievement-wrapper style-2 !flex-col'>
            <div className='mb-0 section-title'>
              <span className='text-white wow fadeInUp'>{locale === 'ar' ? 'مؤشراتي' : 'My Resaults'}</span>
            </div>
            <div className='counter-area'>
              <div className='counter-items wow fadeInUp' data-wow-delay='.3s'>
                <div className='flex justify-center icon'>
                  <FaCheck className='text-6xl text-white' />
                </div>
                <div className='content'>
                  <h2 className='text-center'>{num?.true ?? 0}</h2>
                  <p>{locale === 'ar' ? 'اجابة صحيحه' : 'Correct Answer'}</p>
                </div>
              </div>
              <div className='counter-items wow fadeInUp' data-wow-delay='.5s'>
                <div className='flex justify-center icon'>
                  <IoClose className='text-6xl text-white' />
                </div>
                <div className='content'>
                  <h2 className='text-center'>{num?.false ?? 0}</h2>
                  <p>{locale === 'ar' ? 'اجابات خاطئة' : 'Wrong Answer'}</p>
                </div>
              </div>
              <div className='counter-items wow fadeInUp' data-wow-delay='.7s'>
                <div className='flex justify-center icon'>
                  <IoMdTime className='text-6xl text-white' />
                </div>
                <div className='content'>
                  <h2 className='text-center'>{num?.late ?? 0}</h2>
                  <p>{locale === 'ar' ? 'اجابات متاخرة' : 'Late Answer'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
