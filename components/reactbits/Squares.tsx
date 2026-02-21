"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

export function Squares({ 
  direction = "right",
  speed = 1,
  borderColor = "#e5e7eb",
  squareSize = 40,
  hoverFillColor = "#22c55e",
  className = "",
}: {
  direction?: "right" | "left" | "up" | "down" | "diagonal";
  speed?: number;
  borderColor?: string;
  squareSize?: number;
  hoverFillColor?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const numSquaresX = useRef<number>(0);
  const numSquaresY = useRef<number>(0);
  const drawOffset = useRef({ x: 0, y: 0 });
  const [hoveredSquare, setHoveredSquare] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      numSquaresX.current = Math.ceil(canvas.width / squareSize) + 1;
      numSquaresY.current = Math.ceil(canvas.height / squareSize) + 1;
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const startX = Math.floor(drawOffset.current.x / squareSize) * squareSize;
      const startY = Math.floor(drawOffset.current.y / squareSize) * squareSize;

      ctx.lineWidth = 0.5;

      for (let x = startX; x < canvas.width + squareSize; x += squareSize) {
        for (let y = startY; y < canvas.height + squareSize; y += squareSize) {
          const squareX = x - (drawOffset.current.x % squareSize);
          const squareY = y - (drawOffset.current.y % squareSize);

          if (
            hoveredSquare &&
            Math.floor((x - startX) / squareSize) === hoveredSquare.x &&
            Math.floor((y - startY) / squareSize) === hoveredSquare.y
          ) {
            ctx.fillStyle = hoverFillColor;
            ctx.fillRect(squareX, squareY, squareSize, squareSize);
          }

          ctx.strokeStyle = borderColor;
          ctx.strokeRect(squareX, squareY, squareSize, squareSize);
        }
      }
    };

    const updateAnimation = () => {
      const effectiveSpeed = Math.max(0.1, 10 / speed);
      switch (direction) {
        case "right":
          drawOffset.current.x = (drawOffset.current.x - effectiveSpeed) % squareSize;
          break;
        case "left":
          drawOffset.current.x = (drawOffset.current.x + effectiveSpeed) % squareSize;
          break;
        case "up":
          drawOffset.current.y = (drawOffset.current.y + effectiveSpeed) % squareSize;
          break;
        case "down":
          drawOffset.current.y = (drawOffset.current.y - effectiveSpeed) % squareSize;
          break;
        case "diagonal":
          drawOffset.current.x = (drawOffset.current.x - effectiveSpeed) % squareSize;
          drawOffset.current.y = (drawOffset.current.y - effectiveSpeed) % squareSize;
          break;
        default:
          break;
      }

      drawGrid();
      requestRef.current = requestAnimationFrame(updateAnimation);
    };

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;

      const startX = Math.floor(drawOffset.current.x / squareSize) * squareSize;
      const startY = Math.floor(drawOffset.current.y / squareSize) * squareSize;

      const hoveredSquareX = Math.floor((mouseX + drawOffset.current.x % squareSize) / squareSize);
      const hoveredSquareY = Math.floor((mouseY + drawOffset.current.y % squareSize) / squareSize);

      setHoveredSquare({ x: hoveredSquareX, y: hoveredSquareY });
    };

    const handleMouseLeave = () => {
      setHoveredSquare(null);
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    requestRef.current = requestAnimationFrame(updateAnimation);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [direction, speed, borderColor, hoverFillColor, hoveredSquare, squareSize]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full border-none block ${className}`}
    ></canvas>
  );
}
