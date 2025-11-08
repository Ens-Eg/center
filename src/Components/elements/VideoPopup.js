import { useState } from 'react'
import { FaPlay } from 'react-icons/fa'
import ModalVideo from 'react-modal-video'

export default function VideoPopup() {
  const [isOpen, setOpen] = useState(false)

  return (
    <>
      <span onClick={() => setOpen(true)} className='flex items-center cursor-pointer select-none button-text wow fadeInUp' data-wow-delay='.9s'>
        <span className='!flex justify-center items-center video-btn ripple video-popup text-white'>
          <FaPlay />
        </span>
        <span className='ms-4 d-line'>Watch IT Video</span>
      </span>
      <ModalVideo channel='youtube' autoplay isOpen={isOpen} videoId='vfhzo499OeA' onClose={() => setOpen(false)} />
    </>
  )
}
