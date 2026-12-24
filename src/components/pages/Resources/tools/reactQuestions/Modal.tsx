import React, { useEffect, useRef, useState } from 'react';

// React 17 supports onClose here, but its types leave it out.
declare module 'react' {
  interface DialogHTMLAttributes<T> {
    onClose?: React.ReactEventHandler<T>;
  }
}

function Modal({
  isOpen,
  title,
  onClose,
  children,
}: {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) dialog.current!.showModal();
    else dialog.current!.close();
  }, [isOpen]);

  // The browser closes the dialog on Escape, and onClose tells React about it.
  return (
    <dialog ref={dialog} aria-labelledby="modal-title" onClose={onClose}>
      <h3 id="modal-title">{title}</h3>
      {children}
      <button type="button" onClick={onClose}>
        Cancel
      </button>
    </dialog>
  );
}

export default function DeleteAccount() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);

  const confirm = () => {
    setIsDeleted(true);
    setIsOpen(false);
  };

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Delete account
      </button>
      <p>{isDeleted ? 'Account deleted.' : 'Your account is safe.'}</p>
      <Modal isOpen={isOpen} title="Delete your account?" onClose={() => setIsOpen(false)}>
        <p>You can&apos;t undo this.</p>
        <button type="button" onClick={confirm}>
          Yes, delete it
        </button>
      </Modal>
    </div>
  );
}
