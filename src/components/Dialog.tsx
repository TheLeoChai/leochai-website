import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

type Props = { trigger: string, title: string, close: string, children: ReactNode }
export default function Modal({ trigger, title, close, children }: Props) {
  return <Dialog.Root>
    <Dialog.Trigger className="key">{trigger}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className="dialog" aria-describedby={undefined}>
        <Dialog.Title>{title}</Dialog.Title>
        {children}
        <Dialog.Close className="key">{close}</Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
