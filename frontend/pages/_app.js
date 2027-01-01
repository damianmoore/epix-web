import { useEffect } from 'react'
import Router from 'next/router'
import { trackPageView } from '../helpers'


export default function MyApp({ Component, pageProps, router }) {
  useEffect(() => {
    Router.events.on('routeChangeComplete', trackPageView)
    return () => Router.events.off('routeChangeComplete', trackPageView)
  }, [])

  return <Component {...pageProps} key={router.pathname} />
}
