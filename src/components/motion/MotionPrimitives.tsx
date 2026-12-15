"use client";

import type { ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";

export const EDITORIAL_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

interface FadeInUpProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  once?: boolean;
  className?: string;
}

export function FadeInUp({
  children,
  delay = 0,
  duration = 0.55,
  y = 20,
  once = true,
  className,
  ...rest
}: FadeInUpProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: "some" }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGridProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  staggerDelay?: number;
  delayChildren?: number;
  once?: boolean;
  className?: string;
}

export function StaggerGrid({
  children,
  staggerDelay = 0.07,
  delayChildren = 0.05,
  once = true,
  className,
  ...rest
}: StaggerGridProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: "some" }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  y?: number;
  duration?: number;
  className?: string;
}

export function StaggerItem({
  children,
  y = 18,
  duration = 0.5,
  className,
  ...rest
}: StaggerItemProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        ease: EDITORIAL_EASE,
      },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

interface ScaleTapProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  scaleHover?: number;
  scaleTap?: number;
  className?: string;
}

export function ScaleTap({
  children,
  scaleHover = 1.02,
  scaleTap = 0.97,
  className,
  ...rest
}: ScaleTapProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      whileHover={{ scale: scaleHover }}
      whileTap={{ scale: scaleTap }}
      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface FloatingBadgeProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  amplitude?: number;
  duration?: number;
  className?: string;
}

export function FloatingBadge({
  children,
  amplitude = 6,
  duration = 3.8,
  className,
  ...rest
}: FloatingBadgeProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0] }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface SlideInSectionProps extends HTMLMotionProps<"section"> {
  children: ReactNode;
  direction?: "left" | "right" | "up";
  distance?: number;
  delay?: number;
  duration?: number;
  once?: boolean;
  className?: string;
}

export function SlideInSection({
  children,
  direction = "up",
  distance = 28,
  delay = 0,
  duration = 0.6,
  once = true,
  className,
  ...rest
}: SlideInSectionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <section className={className}>{children}</section>;
  }

  const initialOffset =
    direction === "left"
      ? { x: -distance, y: 0 }
      : direction === "right"
        ? { x: distance, y: 0 }
        : { x: 0, y: distance };

  return (
    <motion.section
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: "some" }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.section>
  );
}
