import type { State, Getters } from './AppState'

const Arrow = ({ direction, enabled }: { direction: String, enabled: boolean }) => {
  const opacity = enabled ? 'opacity-100' : 'opacity-40'
  return <div className={`px-3 ${opacity}`}>{direction}</div>
}
type Props<T> = {
  state: State<T>
  getters: Getters
}
export const BottomPanel = ({ state, getters }: Props<any>) => {
  const hasNextPage = getters.hasNextPage(state)
  const hasPreviousPage = getters.hasPreviousPage(state)
  const currentPage = getters.currentPage(state)
  return (
    <div className="w-full flex justify-center py-2 text-3xl text-white">
      <Arrow direction="◄" enabled={hasPreviousPage} />
      <div>{currentPage + 1}</div>
      <Arrow direction="►" enabled={hasNextPage} />
    </div>
  )
}
