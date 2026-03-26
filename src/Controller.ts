import { useEffect } from "react";

export const JOYSTICK_EVENT = 'joystickEvent'

const ANALOGS = ['left', 'right']

const AXES_MAPPING = [
  ['left', 'x'],
  ['left', 'y'],
  ['right', 'x'],
  ['right', 'y']
]

const BUTTONS = ['a', 'b', 'y', 'x', 'l1', 'r1', 'unknown1', 'unknown2', 'start', 'select', 'r3', 'l3', 'digital_up', 'digital_down', 'digital_left', 'digital_right', 'home'];

const EMPTY_MAPPING = {
  ...ANALOGS.reduce((acc, analog) => ({ ...acc, [analog]: { x: 0, y: 0 } }), {}),
  ...BUTTONS.reduce((acc, button) => ({ ...acc, [button]: false }), {})
}

class Controller {
  constructor(index) {
    this.index = index;
    this.mapping = EMPTY_MAPPING
  }

  update(gamepad) {
    this.updateButtons(gamepad)
    this.updateAnalogs(gamepad)
  }

  updateAnalogs(gamepad) {
    const axes = gamepad.axes

    for (const axeIndex in axes) {
      if (AXES_MAPPING[axeIndex]) {
        const [stick, axe] = AXES_MAPPING[axeIndex]

        const previousValue = this.mapping[stick][axe]
        const newValue = axes[axeIndex]

        if (previousValue != newValue) {
          this.emitEvent({
            stick,
            axe,
            x: axes == 'x' ? newValue : this.mapping[stick].x,
            y: axes == 'y' ? newValue : this.mapping[stick].y
          })
        }

        this.mapping[stick][axe] = newValue
      }
    }
  }

  updateButtons(gamepad) {
    const buttons = gamepad.buttons
    for (const buttonIndex in buttons) {
      const buttonKey = BUTTONS[buttonIndex]
      const previousValue = this.mapping[buttonKey];
      const newValue = buttons[buttonIndex].pressed;

      if (previousValue != newValue) {
        this.emitEvent({ button: buttonKey, value: newValue })
      }
      this.mapping[buttonKey] = newValue;
    }
  }

  emitEvent(data) {
    const event = new CustomEvent(JOYSTICK_EVENT, { detail: { ...data, gamepadIndex: this.index } })

    window.dispatchEvent(event);
  }
}


function updateControllers(controllers) {
  const gamepads = navigator.getGamepads()
  for (const controllerIndex in controllers) {
    if (gamepads[controllerIndex]) {
      controllers[controllerIndex].update(gamepads[controllerIndex])
    }
  }
}

const controllers = [0, 1, 2, 3].map((index) => new Controller(index))

export function registerEvents() {
  return useEffect(() => {
    const loop = () => {

      updateControllers(controllers)

      requestAnimationFrame(loop)
    }

    loop()
  }, [])
}
