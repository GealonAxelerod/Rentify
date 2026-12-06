import { useCallback, useEffect, useRef, useState } from 'react'

const EDGE_GAP = 8
const DRAG_THRESHOLD = 4

function readPosition(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) return saved
  } catch {
    return null
  }
  return null
}

function fitPosition(left, top, width, height) {
  return {
    left: Math.max(EDGE_GAP, Math.min(left, window.innerWidth - width - EDGE_GAP)),
    top: Math.max(EDGE_GAP, Math.min(top, window.innerHeight - height - EDGE_GAP)),
  }
}

export default function useDraggablePanel({ storageKey, isOpen }) {
  const [position, setPosition] = useState(() => readPosition(storageKey))
  const panelRef = useRef(null)
  const dragRef = useRef(null)

  const applyPosition = useCallback((nextPosition) => {
    const panel = panelRef.current
    if (!panel) return
    panel.style.position = 'fixed'
    panel.style.left = `${nextPosition.left}px`
    panel.style.top = `${nextPosition.top}px`
    panel.style.right = 'auto'
    panel.style.bottom = 'auto'
  }, [])

  const constrainPosition = useCallback((left, top) => {
    const panel = panelRef.current
    if (!panel) return { left, top }
    const rect = panel.getBoundingClientRect()
    return fitPosition(left, top, rect.width, rect.height)
  }, [])

  const handlePointerDown = useCallback((event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target.closest('button, input, textarea, select, a, [contenteditable="true"]')) return
    const panel = panelRef.current
    if (!panel) return

    const rect = panel.getBoundingClientRect()
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startLeft: rect.left,
      startTop: rect.top,
      left: rect.left,
      top: rect.top,
      moved: false,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }, [])

  const handlePointerMove = useCallback((event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY

    if (!drag.moved && (Math.abs(deltaX) > DRAG_THRESHOLD || Math.abs(deltaY) > DRAG_THRESHOLD)) {
      drag.moved = true
      panelRef.current?.querySelector('.messages-panel-header, .assistant-header')
        ?.classList.add('is-dragging')
    }
    if (!drag.moved) return

    const nextPosition = constrainPosition(drag.startLeft + deltaX, drag.startTop + deltaY)
    drag.left = nextPosition.left
    drag.top = nextPosition.top
    applyPosition(nextPosition)
  }, [applyPosition, constrainPosition])

  const finishDrag = useCallback((event) => {
    const drag = dragRef.current
    if (!drag || (event && drag.pointerId !== event.pointerId)) return
    dragRef.current = null
    panelRef.current?.querySelector('.messages-panel-header, .assistant-header')
      ?.classList.remove('is-dragging')
    if (drag.moved) setPosition({ left: drag.left, top: drag.top })
  }, [])

  const cancelDrag = useCallback(() => {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null
    if (position) {
      applyPosition(position)
    } else {
      const panel = panelRef.current
      if (panel) {
        panel.style.position = ''
        panel.style.left = ''
        panel.style.top = ''
        panel.style.right = ''
        panel.style.bottom = ''
      }
    }
    panelRef.current?.querySelector('.messages-panel-header, .assistant-header')
      ?.classList.remove('is-dragging')
  }, [applyPosition, position])

  useEffect(() => {
    if (!position) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(position))
    } catch {
      return
    }
  }, [position, storageKey])

  useEffect(() => {
    if (!isOpen || !panelRef.current) return

    const keepPanelVisible = () => {
      const rect = panelRef.current?.getBoundingClientRect()
      if (!rect) return
      const nextPosition = constrainPosition(rect.left, rect.top)
      if (Math.abs(nextPosition.left - rect.left) > 1 || Math.abs(nextPosition.top - rect.top) > 1) {
        setPosition(nextPosition)
        applyPosition(nextPosition)
      } else if (position) {
        applyPosition(position)
      } else {
        setPosition(nextPosition)
      }
    }

    keepPanelVisible()
    window.addEventListener('resize', keepPanelVisible)
    return () => window.removeEventListener('resize', keepPanelVisible)
  }, [applyPosition, constrainPosition, isOpen, position])

  return {
    panelRef,
    positionStyle: position
      ? { position: 'fixed', left: `${position.left}px`, top: `${position.top}px`, right: 'auto', bottom: 'auto' }
      : undefined,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp: finishDrag,
    handlePointerCancel: cancelDrag,
  }
}
