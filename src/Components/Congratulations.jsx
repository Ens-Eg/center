import { useEffect, useState } from 'react'
import Confetti from 'react-confetti'
import useWindowSize from 'react-use/lib/useWindowSize'

function Congratulations() {
  const { width, height } = useWindowSize()
  const [open, setOpen] = useState(true)

  useEffect(() => {
    const timeOut = setTimeout(() => {
      setOpen(false)
    }, 5000)

    return () => {
      clearTimeout(timeOut)
    }
  }, [])

  return (
    <div
      className={`absolute overflow-hidden inset-0 transition-all duration-700 ${open ? '':'opacity-0 invisible'}`}
    >
      <Confetti width={width} height={height} />
    </div>
  )
}

export default Congratulations
