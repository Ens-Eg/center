import { useState } from 'react'
import { useIntl } from 'react-intl'
import { toast } from 'react-toastify'
import { axiosPost } from './axiosCall'

export default function Contact1() {
  const { locale } = useIntl()
  const [loading, setLoading] = useState(false)

  const [data, setData] = useState({
    name: '',
    email: '',
    message: ''
  })

  const handleSubmit = e => {
    e.preventDefault()
    if (data.name && data.email && data.message) {
      setLoading(true)
      axiosPost('student-interface/contact-us/', locale, data, false, true).then(res => {
        if (res.status) {
          toast.success(locale === 'ar' ? 'تم الارسال بنجاح' : 'Message sent successfully')
          setData({
            name: '',
            email: '',
            message: ''
          })
        }
      }).finally(() => {
        setLoading(false)
      })
    } else {
      toast.error(locale === 'ar' ? 'الرجاء ملء جميع الحقول' : 'Please fill all fields')
    }
  }

  return (
    <>
      <section className='contact-section fix section-padding' id='contact'>
        <div className='container'>
          <div className='contact-wrapper'>
            <div className='arrow-shape'>
              <img src='/assets/img/arrow-shape.png' alt='shape-img' />
            </div>
            <div className='row'>
              <div className='col-lg-6 max-w-[700px] mx-auto relative'>
                <div className='contact-image wow fadeInUp' data-wow-delay='.4s'>
                  <div className='cricle-shape'>
                    <img src='/assets/img/circle-shape.png' alt='shape-img' />
                  </div>
                </div>
                <div className='contact-content !ps-[20px] !pe-[15px] mx-4'>
                  <div className='section-title'>
                    <span className='text-white wow fadeInUp'>{locale === 'ar' ? 'اتصل بنا' : 'TALK TO US'}</span>
                    <h2 className='text-white wow fadeInUp' data-wow-delay='.3s'>
                      {locale === 'ar' ? 'كيف يمكننا مساعدتك!' : 'How May We Help You!'}
                    </h2>
                  </div>
                  <form onSubmit={handleSubmit} id='contact-form' method='POST' className='contact-form-items'>
                    <div className='row g-4'>
                      <div className='col-lg-6 wow fadeInUp' data-wow-delay='.3s'>
                        <div className='form-clt'>
                          <span>{locale === 'ar' ? 'اسمك' : 'Your name*'}</span>
                          <input
                            type='text'
                            name='name'
                            id='name'
                            placeholder='Robot fox'
                            value={data.name}
                            onChange={e => setData({ ...data, name: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className='col-lg-6 wow fadeInUp' data-wow-delay='.5s'>
                        <div className='form-clt'>
                          <span>{locale === 'ar' ? 'بريدك الالكتروني' : 'Your Email*'}</span>
                          <input
                            type='email'
                            name='email'
                            id='email'
                            placeholder='info@example.com'
                            value={data.email}
                            onChange={e => setData({ ...data, email: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className='col-lg-12 wow fadeInUp' data-wow-delay='.7s'>
                        <div className='form-clt'>
                          <span>{locale === 'ar' ? 'رسالتك' : 'Message*'}</span>
                          <textarea
                            name='message'
                            id='message'
                            placeholder='Write Message'
                            value={data.message}
                            onChange={e => setData({ ...data, message: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className='col-lg-7 wow fadeInUp' data-wow-delay='.9s'>
                        <button disabled={loading} type='submit' className='bg-white theme-btn'>
                          {loading ? locale==="ar"?"يتم الارسال...":'Sending...' : locale === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
