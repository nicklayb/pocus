import { useEffect, useState } from "react"

const toTimeString = (date: Date) => {
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const seconds = date.getSeconds().toString().padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export const TopPanel = () => {
  const [time, setTime] = useState(new Date())
  const timeString = toTimeString(time)
  const dateString = time.toLocaleDateString('fr-CA', { day: '2-digit', month: 'short', year: '2-digit' })

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full flex justify-between py-2 text-3xl text-white">
      <div> {dateString}</div>
      <div> {timeString}</div>

    </div>
  )
}
