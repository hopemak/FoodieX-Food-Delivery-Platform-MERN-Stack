import { useEffect } from 'react'

const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title
      ? `${title} | Lewi Cafe`
      : "Lewi Cafe — Woliso's Favourite Coffee & Food"
    return () => {
      document.title = "Lewi Cafe — Woliso's Favourite Coffee & Food"
    }
  }, [title])
}

export default usePageTitle
