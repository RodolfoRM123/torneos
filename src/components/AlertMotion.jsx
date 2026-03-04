"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

/**
 * AlertMotion
 * Props:
 * - id (string|number) optional: identifier for lists
 * - type: 'success' | 'error' | 'warning' | 'info' (default: 'info')
 * - title: string | ReactNode - short bold title
 * - message: string | ReactNode - main text
 * - duration: number in ms (0 = persistent). default 4500
 * - onClose: function called when alert closes
 * - action: { label, onClick } optional action button
 * - position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' default 'top-right'
 * - className: extra container classes
 *
 * Simple, accessible alert component with Framer Motion animations and Tailwind styles.
 */

const ICONS = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const COLORS = {
  success: {
    bg: "bg-green-50",
    ring: "ring-green-300",
    text: "text-green-800",
    icon: "text-green-600",
    action: "text-green-700",
  },
  error: {
    bg: "bg-red-50",
    ring: "ring-red-300",
    text: "text-red-800",
    icon: "text-red-600",
    action: "text-red-700",
  },
  warning: {
    bg: "bg-amber-50",
    ring: "ring-amber-300",
    text: "text-amber-800",
    icon: "text-amber-600",
    action: "text-amber-700",
  },
  info: {
    bg: "bg-sky-50",
    ring: "ring-sky-300",
    text: "text-sky-800",
    icon: "text-sky-600",
    action: "text-sky-700",
  },
};

export default function AlertMotion({
  id,
  type = "info",
  title,
  message,
  duration = 4500,
  onClose,
  action,
  position = "top-right",
  className = "",
}) {
  useEffect(() => {
    if (!duration || duration <= 0) return;
    const t = setTimeout(() => {
      onClose?.(id);
    }, duration);
    return () => clearTimeout(t);
  }, [duration, id, onClose]);

  const Icon = ICONS[type] || Info;
  const color = COLORS[type] || COLORS.info;

  const containerPosition = {
    "top-right": "top-6 right-6",
    "top-left": "top-6 left-6",
    "bottom-right": "bottom-6 right-6",
    "bottom-left": "bottom-6 left-6",
    "top-center": "top-6 left-1/2 transform -translate-x-1/2",
  }[position];

  const variants = {
    hidden: { opacity: 0, y: -12, scale: 0.98 },
    enter: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -8, scale: 0.98 },
  };

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={`fixed z-50 pointer-events-none ${containerPosition} ${className}`}
    >
      <AnimatePresence>
        <motion.div
          key={id ?? Math.random()}
          initial="hidden"
          animate="enter"
          exit="exit"
          variants={variants}
          transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          className={`pointer-events-auto max-w-sm w-full rounded-2xl ${color.bg} shadow-lg ring-1 ring-black/5 ${color.ring}`}
          role="status"
          aria-label={title ? `${type} alert: ${title}` : `${type} alert`}
        >
          <div className="flex gap-3 items-start p-4">
            <div className="flex-shrink-0">
              <span className={`inline-flex rounded-md p-1 ${color.bg}`}>
                <Icon className={`w-6 h-6 ${color.icon}`} aria-hidden />
              </span>
            </div>

            <div className="flex-1 min-w-0">
              {title && (
                <div className={`font-semibold text-sm ${color.text} truncate`}>{title}</div>
              )}
              {message && (
                <div className={`mt-1 text-sm ${color.text} opacity-90`}>{message}</div>
              )}

              {action && (
                <div className="mt-3">
                  <button
                    onClick={() => action.onClick?.(id)}
                    className={`text-sm font-medium outline-none focus:ring-2 focus:ring-offset-1 focus:ring-opacity-60 ${color.action} underline`}
                  >
                    {action.label}
                  </button>
                </div>
              )}
            </div>

            <div className="ml-2 flex-shrink-0">
              <button
                onClick={() => onClose?.(id)}
                aria-label="Close notification"
                className="rounded-md p-1 hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-offset-1"
              >
                <X className="w-4 h-4 text-neutral-600" aria-hidden />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

