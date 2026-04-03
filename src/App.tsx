import { useEffect, useReducer } from 'react'
import './App.css'
import * as Controller from './Controller.ts'

const FAKE_ITEMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]

const FAKE_RECORDS = FAKE_ITEMS.map((item) => ({
  id: item,
  name: `Item ${item}`,
  description: `Description for item ${item}`,
}))

const ROWS = 2
const COLUMNS = 5
const VISIBLE_ITEMS = ROWS * COLUMNS

const INITIAL_STATE = {
  records: [],
  currentPage: 0,
  highlightedItem: [0, 0]
}

const indexHighlighted = (state, index) => {
  return toIndex(state.highlightedItem) === index
}

const toIndex = ([row, column]) => row * COLUMNS + column

const newState = (records) => ({ ...INITIAL_STATE, records })

const countPage = (state) => {
  return Math.ceil(state.records.length / VISIBLE_ITEMS) - 1
}

const hasNextPage = (state) => {
  return (state.currentPage < countPage(state))
}

const visibleItems = (state) => {
  return state.records.slice(state.currentPage * VISIBLE_ITEMS, (state.currentPage + 1) * VISIBLE_ITEMS)
}

const setHighlighted = (state, [row, column]) => {
  const index = toIndex([row, column])
  if (index < visibleItems(state).length) {
    return [row, column]
  }

  return state.highlightedItem
}


const reduceState = (state, action) => {
  const [row, column] = state.highlightedItem
  switch (action.type) {
    case 'LEFT': {
      if (column === 0 && state.currentPage > 0) {
        return {
          ...state,
          highlightedItem: [row, COLUMNS - 1],
          currentPage: state.currentPage - 1
        }
      }

      if (column !== 0) {
        return {
          ...state,
          highlightedItem: setHighlighted(state, [row, column - 1])
        }
      }
      return state
    }

    case 'RIGHT': {
      if (column === COLUMNS - 1 && hasNextPage(state)) {
        return {
          ...state,
          highlightedItem: [row, 0],
          currentPage: state.currentPage + 1
        }
      }

      if (column !== COLUMNS - 1) {
        return {
          ...state,
          highlightedItem: setHighlighted(state, [row, column + 1])
        }
      }
      return state
    }

    case 'UP': {
      if (row > 0) {
        return {
          ...state,
          highlightedItem: setHighlighted(state, [row - 1, column])
        }
      }
      return state
    }

    case 'DOWN': {
      if (row < ROWS - 1) {
        return {
          ...state,
          highlightedItem: setHighlighted(state, [row + 1, column])
        }
      }
      return state
    }

    default: return state
  }
}


function App() {
  const [state, dispatch] = useReducer(reduceState, newState(FAKE_RECORDS))

  const items = visibleItems(state)
  Controller.registerEvents()

  useEffect(() => {
    console.log('registering event listener')
    const handler = (e) => {
      console.log({ e })
      if (e.detail.value === false) {
        console.log(e.detail.button)
        switch (e.detail.button) {
          case Controller.BUTTONS.DPAD_LEFT:
            return dispatch({ type: 'LEFT' })
          case Controller.BUTTONS.DPAD_RIGHT:
            return dispatch({ type: 'RIGHT' })
          case Controller.BUTTONS.DPAD_UP:
            return dispatch({ type: 'UP' })

          case Controller.BUTTONS.DPAD_DOWN:
            return dispatch({ type: 'DOWN' })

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
    <div key={record.id} className={indexHighlighted(state, recordIndex) ? 'bg-blue-400' : 'bg-gray-400'} >
      <h3> {record.name} ({recordIndex})</h3>
    </div >
  )

  console.log("RENDER")

  return (
    <>
      <div className="bg-red-400 grid grid-cols-5 gap-4 p-4" >
        {records}
      </div>
    </>
  )
}

export default App
