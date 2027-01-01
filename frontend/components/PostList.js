import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

import Card from '../components/Card'


const motionConfig = {
  type: 'spring',
  damping: 20,
  stiffness: 100
}

const masonryOptions = {
  itemSelector: 'li',
  columnWidth:  250,
  fitWidth:     true,
  gutter:       30,
  stagger:      100,
}

const PostList = ({ posts }) => {
  const listRef = useRef(null)

  useEffect(() => {
    let masonry
    let cancelled = false

    // masonry-layout needs `window` at import time so can't be loaded during SSR
    import('masonry-layout').then(({ default: Masonry }) => {
      if (!cancelled && listRef.current) {
        masonry = new Masonry(listRef.current, masonryOptions)
      }
    })

    return () => {
      cancelled = true
      masonry?.destroy()
    }
  }, [posts])

  if (!posts) {
    return null
  }

  return (
    <>
      <motion.div
        transition={motionConfig}
        initial={{ y: "100vh" }}
        animate={{ y: 0 }}
        id="masonry-container"
      >
        <ul ref={listRef} id="masonry-block">
          {posts.map((post, index) => <Card post={post} key={index} />)}
        </ul>
      </motion.div>

      <style jsx global>{`
        #masonry-container {
          padding: 0 30px;
        }
        #masonry-container ul {
          padding: 0;
        }
        #masonry-block {
          margin: 30px auto;
        }
      `}</style>
    </>
  )
}

export default PostList
