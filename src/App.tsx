import { useEffect } from 'react'
import './App.css'
import * as Controller from './Controller.ts'
import { useAppState, VISIBLE_ITEMS } from './AppState.ts'
import { TopPanel } from './TopPanel.tsx'
import { BottomPanel } from './BottomPanel.tsx'

const FAKE_COUNT = 25

const FAKE_ITEMS = Array.from({ length: FAKE_COUNT }, (_, i) => i + 1)

const FAKE_RECORDS = FAKE_ITEMS.map((item) => ({
  id: item,
  name: `Item ${item}`,
  description: `Description for item ${item}`,
}))


function App() {
  const [state, getters, setters] = useAppState([])

  const items = getters.visibleItems(state)
  const placeholders = Array.from({ length: VISIBLE_ITEMS - items.length }, (_, i) => i)

  useEffect(() => {
    setTimeout(() => {
      setters.putRecords(FAKE_RECORDS)
    }, 1000)
  }, [])

  Controller.registerEvents()

  useEffect(() => {
    const handler = (e) => {
      if (e.detail.value === false) {
        switch (e.detail.button) {
          case Controller.BUTTONS.DPAD_LEFT:
            return setters.left()
          case Controller.BUTTONS.DPAD_RIGHT:
            return setters.right()
          case Controller.BUTTONS.DPAD_UP:
            return setters.up()
          case Controller.BUTTONS.DPAD_DOWN:
            return setters.down()
          case Controller.BUTTONS.L1:
            return setters.previousPage()
          case Controller.BUTTONS.R1:
            return setters.nextPage()

          default:
            return null
        }
      }
    }
    window.addEventListener(Controller.JOYSTICK_BUTTON_EVENT, handler)
    return () => {
      window.removeEventListener(Controller.JOYSTICK_BUTTON_EVENT, handler)
    }
  }, [])

  const records = items.map((record, recordIndex) =>
    <div key={record.id} className={`rounded-lg p-4 border-5 ${getters.indexHighlighted(state, recordIndex) ? 'border-gray-300 bg-gray-100 shadow-md' : 'border-transparent bg-gray-400 scale-90 shadow-sm'}`}>
      <h3> {record.name} ({recordIndex})</h3>
    </div >
  )
  const placeholderElements = placeholders.map((_, index) =>
    <div key={index} className="rounded-lg opacity-20 bg-white border-5 border-transparent p-4 scale-90 text-transparent">
      placeholder
    </div>
  )

  return (
    <div className="gradient-background w-screen h-screen flex items-center flex-col justify-between px-6 py-4">
      <TopPanel />
      <div className="flex-grow-0 flex-shrink-0 basis-3/5 w-full grid grid-cols-5 gap-4">
        {records}
        {placeholderElements}
      </div>
      <BottomPanel state={state} getters={getters} />
    </div>
  )
}

export default App
