import React, { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'

function QrView({ qrDesign, setLoading }) {
  const [image, setImage] = useState(null)

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await fetch(`https://api.allorigins.win/get?url=${qrDesign.imageSettings.src}`)
        const data = await response.json()
        setImage(data.contents)
      } catch (error) {
        setLoading(false)
        setImage(qrDesign.imageSettings.src)
      }
    }
    if (qrDesign.imageSettings.src && !qrDesign.imageSettings.src.includes('blob:http://')) {
      fetchImage()
    } else {
      setLoading(false)
      setImage(qrDesign.imageSettings.src)
    }
  }, [qrDesign])

  return (
    <div className='relative svgContainer'>
      <QRCodeSVG
        className='rounded-lg'
        value={qrDesign.value ?? ''}
        size={qrDesign.size}
        bgColor={qrDesign.bgColor}
        fgColor={qrDesign.fgColor}
        level={qrDesign.level}
        imageSettings={
          qrDesign.imageSettings.isView ? { ...qrDesign.imageSettings, src: image ?? qrDesign.imageSettings.src } : {}
        }
      />
      {qrDesign.imageSettings.isView && qrDesign.imageSettings.src && (
        <div className='absolute top-0 left-0  flex justify-center items-center w-full h-full'>
          <div
            onLoad={() => {
              if (setLoading) {
                setLoading(false)
              }
            }}
            onError={() => {
              if (setLoading) {
                setLoading(false)
              }
            }}
            className=''
            style={{
              backgroundColor: qrDesign.bgColor,
              width: qrDesign.imageSettings.width,
              height: qrDesign.imageSettings.height
            }}
          >
            <img src={image ?? qrDesign.imageSettings.src} alt='qr' className='w-full h-full' />
          </div>
        </div>
      )}
    </div>
  )
}

export default QrView
