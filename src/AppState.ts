import { useReducer } from 'react'

const ROWS = 2
const COLUMNS = 5
export const VISIBLE_ITEMS = ROWS * COLUMNS

type Coordinates = [number, number]

export type State<T> = {
  records: T[],
  currentPage: number,
  highlightedItem: Coordinates
}

const INITIAL_STATE: State<any> = {
  records: [],
  currentPage: 0,
  highlightedItem: [0, 0]
}

const indexHighlighted = <T>(state: State<T>, index: number): boolean => {
  return toIndex(state.highlightedItem) === index
}

const toIndex = ([row, column]: Coordinates): number => row * COLUMNS + column

const newState = <T>(records: T[]): State<T> => ({ ...INITIAL_STATE, records })

const countPage = <T>(state: State<T>): number => {
  return Math.ceil(state.records.length / VISIBLE_ITEMS) - 1
}

const hasNextPage = <T>(state: State<T>): boolean => {
  return (state.currentPage < countPage(state))
}

const hasPreviousPage = <T>(state: State<T>): boolean => {
  return state.currentPage > 0
}

const visibleItems = <T>(state: State<T>): T[] => {
  return state.records.slice(state.currentPage * VISIBLE_ITEMS, (state.currentPage + 1) * VISIBLE_ITEMS)
}

const setHighlighted = <T>(state: State<T>, [row, column]: Coordinates): Coordinates => {
  const index = toIndex([row, column])
  if (index < visibleItems(state).length) {
    return [row, column]
  }

  return state.highlightedItem
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

type Action<T> =
  | { type: Direction }
  | { type: 'PUT_RECORDS', records: T[] }
  | { type: 'NEXT_PAGE' }
  | { type: 'PREVIOUS_PAGE' }

const reduceState = <T>(state: State<T>, action: Action<T>): State<T> => {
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
        const newPage = state.currentPage + 1
        const newRow = toIndex([row, 0]) + (newPage * VISIBLE_ITEMS) >= state.records.length ? 0 : row
        console.log({ index: toIndex([row, 0]), length: state.records.length })
        return {
          ...state,
          highlightedItem: [newRow, 0],
          currentPage: newPage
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

    case 'PUT_RECORDS': {
      return {
        ...state,
        records: action.records,
      }
    }

    case 'NEXT_PAGE': {
      if (hasNextPage(state)) {
        return {
          ...state,
          currentPage: state.currentPage + 1,
          highlightedItem: [0, 0]
        }
      }
      return state
    }

    case 'PREVIOUS_PAGE': {
      if (hasPreviousPage(state)) {
        return {
          ...state,
          currentPage: state.currentPage - 1,
          highlightedItem: [0, 0]
        }
      }
      return state
    }

    default: return state
  }
}

export type Getters = {
  visibleItems: <T>(state: State<T>) => T[],
  indexHighlighted: <T>(state: State<T>, index: number) => boolean,
  currentPage: <T>(state: State<T>) => number,
  recordCount: <T>(state: State<T>) => number,
  hasNextPage: <T>(state: State<T>) => boolean,
  hasPreviousPage: <T>(state: State<T>) => boolean
}

export type Setters = {
  up: () => void,
  down: () => void,
  left: () => void,
  right: () => void,
  putRecords: <T>(records: T[]) => void,
  nextPage: () => void,
  previousPage: () => void
}

const getters = {
  visibleItems,
  indexHighlighted,
  currentPage: <T>(state: State<T>): number => state.currentPage,
  recordCount: <T>(state: State<T>): number => state.records.length,
  hasNextPage,
  hasPreviousPage
}

const setters = (dispatch: React.Dispatch<Action<any>>) => ({
  up: () => dispatch({ type: 'UP' }),
  down: () => dispatch({ type: 'DOWN' }),
  left: () => dispatch({ type: 'LEFT' }),
  right: () => dispatch({ type: 'RIGHT' }),
  nextPage: () => dispatch({ type: 'NEXT_PAGE' }),
  previousPage: () => dispatch({ type: 'PREVIOUS_PAGE' }),
  putRecords: (records: any[]) => dispatch({ type: 'PUT_RECORDS', records: records }),
})

export const useAppState = <T>(records: T[]): [State<T>, Getters, Setters] => {
  const [state, dispatch] = useReducer(reduceState, newState(records))
  return [state, getters, setters(dispatch)]
}
