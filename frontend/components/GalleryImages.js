import { useState } from 'react'
import { RowsPhotoAlbum } from 'react-photo-album'
import Lightbox from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Fullscreen from 'yet-another-react-lightbox/plugins/fullscreen'
import 'react-photo-album/rows.css'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/counter.css'


// The API returns srcSet entries as strings like "/path/image.jpg 500w"
function parseSrcSet(image) {
  return (image.srcSet || []).map(entry => {
    const [, src, width] = entry.match(/^(.+) (\d+)w$/)
    return {
      src,
      width: Number(width),
      height: Math.round(width * image.height / image.width),
    }
  })
}

const GalleryImages = ({ images }) => {
  const [currentImage, setCurrentImage] = useState(-1)
  const photos = images.map(image => ({ ...image, srcSet: parseSrcSet(image) }))

  return (
    <>
      <div className="gallery">
        <RowsPhotoAlbum
          photos={photos}
          targetRowHeight={150}
          spacing={4}
          sizes={{
            size: '840px',
            sizes: [{ viewport: '(max-width: 940px)', size: 'calc(100vw - 60px)' }],
          }}
          onClick={({ index }) => setCurrentImage(index)}
        />
        <Lightbox
          open={currentImage >= 0}
          index={currentImage}
          close={() => setCurrentImage(-1)}
          slides={photos}
          plugins={[Counter, Fullscreen]}
        />
      </div>
      <style jsx>{`
        .gallery {
          margin: 0 0 16px 0;
        }
      `}</style>
    </>
  )
}

export default GalleryImages
