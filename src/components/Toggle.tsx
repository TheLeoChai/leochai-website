import * as Toggle from '@radix-ui/react-toggle'
import type { ComponentProps } from 'react'

export default function SwitchKey(props: ComponentProps<typeof Toggle.Root>) {
  return <Toggle.Root {...props} className={['key', props.className].join(' ')} />
}
