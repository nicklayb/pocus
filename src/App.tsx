import { useEffect, useState } from 'react'
import './App.css'
import * as Controller from './Controller.ts'

function App() {
  const [state, setState] = useState({})

  Controller.registerEvents()

  useEffect(() => {
    window.addEventListener(Controller.JOYSTICK_EVENT, (e) => {
      if (e.detail.button) {
        console.log(state)
        setState(currentState => ({ ...currentState, [e.detail.button]: e.detail.value }))
      }
    })
  }, [])


  const buttons = Object.entries(state).reduce((acc, [key, value]) => {
    if (value) {
      return [...acc, key]
    }
    return acc
  }, [])

  return (
    <>
      <div className="bg-red-400">
        {buttons}
      </div>
    </>
  )
}

export default App
