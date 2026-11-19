/** EventTarget that counts its listeners, to prove nothing leaks after stop(). */
export class CountingEventTarget extends EventTarget {
  listenerCount = 0

  override addEventListener(...args: Parameters<EventTarget['addEventListener']>): void {
    this.listenerCount++
    super.addEventListener(...args)
  }

  override removeEventListener(...args: Parameters<EventTarget['removeEventListener']>): void {
    this.listenerCount--
    super.removeEventListener(...args)
  }
}
