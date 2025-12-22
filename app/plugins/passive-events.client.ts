export default defineNuxtPlugin(() => {
  if (typeof window === 'undefined') return

  const EVENTS_TO_MODIFY = ['touchstart', 'touchmove', 'wheel', 'mousewheel']

  const originalAddEventListener = EventTarget.prototype.addEventListener

  EventTarget.prototype.addEventListener = function (
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) {
    let modOptions = options

    if (EVENTS_TO_MODIFY.includes(type)) {
      if (typeof options === 'boolean') {
        modOptions = {
          capture: options,
          passive: true
        }
      } else if (typeof options === 'object') {
        modOptions = {
          ...options,
          passive: options.passive !== undefined ? options.passive : true
        }
      } else {
        modOptions = {
          passive: true
        }
      }
    }

    return originalAddEventListener.call(this, type, listener, modOptions)
  }
})
