import { useEffect, useState } from 'react'
import './TooltipManager.css'

const CONTROL_SELECTOR = 'button, a[href], [role="button"]'

export default function TooltipManager() {
  const [tooltip, setTooltip] = useState(null)

  useEffect(() => {
    let activeControl = null

    const findControl = (target) => (
      target instanceof Element ? target.closest(CONTROL_SELECTOR) : null
    )

    const hideTooltip = () => {
      activeControl = null
      setTooltip(null)
    }

    const showTooltip = (control) => {
      const label = control.getAttribute('data-tooltip')?.trim()
        || control.getAttribute('aria-label')?.trim()
      const visibleText = control.innerText?.trim() || ''
      const countOnlyText = /^[\d\s.,+/-]+$/.test(visibleText)

      if (!control.querySelector('svg') || (visibleText && !countOnlyText) || !label) {
        hideTooltip()
        return
      }

      const rect = control.getBoundingClientRect()
      const maxWidth = Math.min(240, window.innerWidth - 16)
      const estimatedWidth = Math.min(maxWidth, Math.max(40, label.length * 7 + 18))
      const center = rect.left + rect.width / 2
      const left = Math.max(
        8 + estimatedWidth / 2,
        Math.min(center, window.innerWidth - 8 - estimatedWidth / 2),
      )
      const placement = rect.top >= 48 ? 'top' : 'bottom'

      activeControl = control
      setTooltip({
        label,
        left,
        top: placement === 'top' ? rect.top - 8 : rect.bottom + 8,
        placement,
      })
    }

    const handlePointerOver = (event) => {
      if (event.pointerType === 'touch') return

      const control = findControl(event.target)
      if (control) showTooltip(control)
    }

    const handlePointerOut = (event) => {
      const control = findControl(event.target)
      if (
        control === activeControl
        && !control.contains(event.relatedTarget)
      ) {
        hideTooltip()
      }
    }

    const handleFocusIn = (event) => {
      const control = findControl(event.target)
      if (control) showTooltip(control)
    }

    const handleFocusOut = (event) => {
      const control = findControl(event.target)
      if (
        control === activeControl
        && !control.contains(event.relatedTarget)
      ) {
        hideTooltip()
      }
    }

    const updatePosition = () => {
      if (activeControl?.isConnected) {
        showTooltip(activeControl)
      } else {
        hideTooltip()
      }
    }

    document.addEventListener('pointerover', handlePointerOver)
    document.addEventListener('pointerout', handlePointerOut)
    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('focusout', handleFocusOut)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)

    return () => {
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('pointerout', handlePointerOut)
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('focusout', handleFocusOut)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [])

  if (!tooltip) return null

  return (
    <div
      className="rentify-tooltip"
      data-placement={tooltip.placement}
      style={{ left: tooltip.left, top: tooltip.top }}
      aria-hidden="true"
    >
      {tooltip.label}
    </div>
  )
}
