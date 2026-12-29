"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"
import { XIcon } from "lucide-react"

import { Button } from "@/shared/ui/button"

const DrawerSwipeContext = React.createContext<(() => void) | null>(null)

function Drawer({ onOpenChange, ...props }: DialogPrimitive.Root.Props) {
  const closeDrawer = React.useCallback(() => {
    onOpenChange?.(false, {} as never)
  }, [onOpenChange])

  return (
    <DrawerSwipeContext.Provider value={onOpenChange ? closeDrawer : null}>
      <DialogPrimitive.Root
        data-slot="drawer"
        onOpenChange={onOpenChange}
        {...props}
      />
    </DrawerSwipeContext.Provider>
  )
}

function DrawerTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/25 backdrop-blur-[1px] transition-opacity duration-200 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

const SWIPE_CLOSE_THRESHOLD = 80

function DrawerContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  const closeFromContext = React.useContext(DrawerSwipeContext)
  const closeBtnRef = React.useRef<HTMLButtonElement>(null)
  const popupRef = React.useRef<HTMLDivElement>(null)
  const dragStartRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  })
  const [dragY, setDragY] = React.useState(0)
  const [isDragging, setIsDragging] = React.useState(false)

  const triggerClose = () => {
    if (closeBtnRef.current) {
      closeBtnRef.current.click()
      return
    }
    closeFromContext?.()
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1 || window.innerWidth >= 640) return
    const popup = popupRef.current
    if (!popup) return
    let target = e.target instanceof Element ? e.target : null
    while (target && target !== popup) {
      if (target.scrollTop > 0) return
      target = target.parentElement
    }
    dragStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      active: true,
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active || e.touches.length !== 1) return
    const dx = e.touches[0].clientX - dragStartRef.current.x
    const dy = e.touches[0].clientY - dragStartRef.current.y
    if (!isDragging && Math.abs(dx) > Math.abs(dy)) {
      dragStartRef.current.active = false
      return
    }
    if (dy <= 0) {
      setDragY(0)
      return
    }
    setIsDragging(true)
    setDragY(dy)
  }

  const handleTouchEnd = () => {
    if (!dragStartRef.current.active) return
    dragStartRef.current.active = false
    const shouldClose = dragY >= SWIPE_CLOSE_THRESHOLD
    setIsDragging(false)
    setDragY(0)
    if (shouldClose) triggerClose()
  }

  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DialogPrimitive.Popup
        ref={popupRef}
        data-slot="drawer-content"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={
          dragY > 0
            ? { transform: `translateY(${dragY}px)`, transition: "none" }
            : undefined
        }
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-2xl border-t border-border bg-background text-sm text-foreground shadow-lg outline-none transition-transform duration-200 ease-out data-starting-style:translate-y-full data-ending-style:translate-y-full sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-full sm:max-w-md sm:rounded-t-none sm:border-t-0 sm:border-l sm:data-starting-style:translate-y-0 sm:data-ending-style:translate-y-0 sm:data-starting-style:translate-x-full sm:data-ending-style:translate-x-full",
          isDragging && "select-none",
          className
        )}
        {...props}
      >
        <div
          className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-muted sm:hidden"
          aria-hidden="true"
        />
        <DialogPrimitive.Close
          ref={closeBtnRef}
          data-slot="drawer-close"
          className={showCloseButton ? undefined : "sr-only"}
          render={
            <Button
              variant="ghost"
              size="icon"
              className={showCloseButton ? "absolute top-3 right-3 size-8" : "sr-only"}
            />
          }
        >
          <XIcon className="size-4" />
          <span className="sr-only">Закрыть</span>
        </DialogPrimitive.Close>
        {children}
      </DialogPrimitive.Popup>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-1 border-b border-border px-4 py-3 pr-12",
        className
      )}
      {...props}
    />
  )
}

function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn("flex-1 overflow-y-auto px-4 py-4", className)}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
        className
      )}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-base font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
