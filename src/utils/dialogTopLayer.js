let supportsDisplayTransition;

function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
}

export async function closeTopLayer(dialog, onClosed) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 1000))
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
  if (onClosed) onClosed();
}

export function attachDialogEnhancements(dialog, onClosed) {
  if (!dialog) return () => {};

  const handleCancel = (event) => {
    event.preventDefault();
    closeTopLayer(dialog, onClosed);
  };

  const handleClose = () => {
    dialog.returnValue = '';
    if (onClosed) onClosed();
  };

  dialog.addEventListener('cancel', handleCancel);
  dialog.addEventListener('close', handleClose);

  let handlePointerDown;
  let handlePointerUp;

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    handlePointerDown = (e) => {
      pressedOutside = outside(e);
    };
    handlePointerUp = (e) => {
      if (pressedOutside && outside(e)) closeTopLayer(dialog, onClosed);
    };
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
  }

  return () => {
    dialog.removeEventListener('cancel', handleCancel);
    dialog.removeEventListener('close', handleClose);
    if (handlePointerDown) dialog.removeEventListener('pointerdown', handlePointerDown);
    if (handlePointerUp) dialog.removeEventListener('pointerup', handlePointerUp);
  };
}
