'use client';

import { AuthForm } from '@/features/auth/components/auth-form';
import { Modal, ModalContent } from '@/ui/modal';

type LoginModalProps = {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  onAuthenticated?: () => void;
};

export function LoginModal({ open, onOpenChange, onAuthenticated }: LoginModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-[560px] overflow-hidden p-0" showCloseButton>
        <div className="border-b border-border px-6 py-4">
          <h3 className="text-base font-bold text-foreground">ورود به حساب کاربری</h3>
        </div>
        <div className="p-4 sm:p-5">
          <AuthForm
            mode="modal"
            onAuthenticated={() => {
              onOpenChange(false);
              onAuthenticated?.();
            }}
          />
        </div>
      </ModalContent>
    </Modal>
  );
}
