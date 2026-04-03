import { useEffect } from "react";

const toAnalogPayload = (x: Number, y: Number) => ({ x: Math.round(x * 10), y: Math.round(y * 10) })

export const JOYSTICK_EVENT = 'joystickEvent'
export const JOYSTICK_ANALOG_EVENT = 'joystickAnalogEvent'
export const JOYSTICK_BUTTON_EVENT = 'joystickButtonEvent'

const ANALOGS = ['left', 'right']

const ANALOG_THRESHOLD = 0.8

const AXES_MAPPING = [
  ['left', 'x'],
  ['left', 'y'],
  ['right', 'x'],
  ['right', 'y']
]

export const BUTTONS = {
  A: 'a',
  B: 'b',
  Y: 'y',
  X: 'x',
  L1: 'l1',
  R1: 'r1',
  L2: 'l2',
  R2: 'r2',
  START: 'start',
  SELECT: 'select',
  R3: 'r3',
  L3: 'l3',
  DPAD_UP: 'digital_up',
  DPAD_DOWN: 'digital_down',
  DPAD_LEFT: 'digital_left',
  DPAD_RIGHT: 'digital_right',
  HOME: 'home'
}

const BUTTON_LIST = [BUTTONS.A, BUTTONS.B, BUTTONS.Y, BUTTONS.X, BUTTONS.L1, BUTTONS.R1, BUTTONS.L2, BUTTONS.R2, BUTTONS.START, BUTTONS.SELECT, BUTTONS.R3, BUTTONS.L3, BUTTONS.DPAD_UP, BUTTONS.DPAD_DOWN, BUTTONS.DPAD_LEFT, BUTTONS.DPAD_RIGHT, BUTTONS.HOME];

const EMPTY_MAPPING = {
  ...ANALOGS.reduce((acc, analog) => ({ ...acc, [analog]: toAnalogPayload(0, 0) }), {}),
  ...BUTTON_LIST.reduce((acc, button) => ({ ...acc, [button]: false }), {})
}

class Controller {
  private index;
  private mapping;

  constructor(index: Number) {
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
          this.emitEvent(JOYSTICK_ANALOG_EVENT, {
            stick,
            axe,
            x: axes == 'x' ? newValue : this.mapping[stick].x,
            y: axes == 'y' ? newValue : this.mapping[stick].y
          })

          this.mapping[stick][axe] = newValue
        }
      }
    }
  }

  updateButtons(gamepad) {
    const buttons = gamepad.buttons
    for (const buttonIndex in buttons) {
      const buttonKey = BUTTON_LIST[buttonIndex]

      const previousValue = this.mapping[buttonKey];
      const newValue = buttons[buttonIndex].pressed;

      if (previousValue != newValue) {
        console.log(buttons[buttonIndex])
        this.emitEvent(JOYSTICK_BUTTON_EVENT, { button: buttonKey, value: newValue })
      }
      this.mapping[buttonKey] = newValue;
    }
  }

  emitEvent(eventName, data) {
    console.log("EMIT")
    const event = new CustomEvent(eventName, { detail: { ...data, gamepadIndex: this.index } })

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
