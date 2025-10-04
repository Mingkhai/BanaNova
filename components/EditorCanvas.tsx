import React, { useRef, useEffect, useState, useCallback } from 'react';

interface EditorCanvasProps {
    imageUrl: string;
    brushSize: number;
    tool: 'brush' | 'eraser';
    onMaskChange: (mask: Blob | null) => void;
    clearMask: boolean;
    setClearMask: (clear: boolean) => void;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
    imageUrl,
    brushSize,
    tool,
    onMaskChange,
    clearMask,
    setClearMask
}) => {
    const imageCanvasRef = useRef<HTMLCanvasElement>(null);
    const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    const getCanvasCoordinates = (event: React.MouseEvent<HTMLCanvasElement>): { x: number, y: number } | null => {
        const canvas = drawingCanvasRef.current;
        if (!canvas) return null;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (event.clientX - rect.left) * scaleX,
            y: (event.clientY - rect.top) * scaleY,
        };
    };

    const draw = useCallback((x: number, y: number) => {
        const ctx = drawingCanvasRef.current?.getContext('2d');
        if (!ctx || !lastPos) return;

        ctx.beginPath();
        ctx.moveTo(lastPos.x, lastPos.y);
        ctx.lineTo(x, y);
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (tool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.strokeStyle = 'rgba(0,0,0,1)';
        } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = 'rgba(255, 0, 150, 0.7)'; // Semi-transparent pink
        }

        ctx.stroke();
        setLastPos({ x, y });
    }, [brushSize, tool, lastPos]);

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const pos = getCanvasCoordinates(e);
        if (pos) {
            setIsDrawing(true);
            setLastPos(pos);
        }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        const pos = getCanvasCoordinates(e);
        if (pos) {
            requestAnimationFrame(() => draw(pos.x, pos.y));
        }
    };

    const handleMouseUpOrLeave = useCallback(() => {
        if (isDrawing) {
            setIsDrawing(false);
            setLastPos(null);
            drawingCanvasRef.current?.toBlob((blob) => {
                onMaskChange(blob);
            }, 'image/png');
        }
    }, [isDrawing, onMaskChange]);

    // Effect to draw the source image
    useEffect(() => {
        const imageCtx = imageCanvasRef.current?.getContext('2d');
        const drawingCtx = drawingCanvasRef.current?.getContext('2d');
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.src = imageUrl;
        image.onload = () => {
            const aspectRatio = image.naturalWidth / image.naturalHeight;
            const containerWidth = imageCanvasRef.current?.parentElement?.clientWidth || 800;
            const width = containerWidth;
            const height = width / aspectRatio;

            setDimensions({ width, height });

            if (imageCanvasRef.current) {
                imageCanvasRef.current.width = width;
                imageCanvasRef.current.height = height;
            }
            if (drawingCanvasRef.current) {
                drawingCanvasRef.current.width = width;
                drawingCanvasRef.current.height = height;
            }

            imageCtx?.drawImage(image, 0, 0, width, height);
            // Clear any previous mask
             if (drawingCtx) {
                drawingCtx.clearRect(0, 0, width, height);
                onMaskChange(null);
            }
        };
    }, [imageUrl, onMaskChange]);

     // Effect to clear the mask when requested
    useEffect(() => {
        if (clearMask && drawingCanvasRef.current) {
            const ctx = drawingCanvasRef.current.getContext('2d');
            ctx?.clearRect(0, 0, dimensions.width, dimensions.height);
            onMaskChange(null);
            setClearMask(false); // Reset the trigger
        }
    }, [clearMask, dimensions, onMaskChange, setClearMask]);


    return (
        <div className="relative" style={{ width: dimensions.width, height: dimensions.height }}>
            <canvas
                ref={imageCanvasRef}
                className="absolute top-0 left-0"
                style={{ zIndex: 1 }}
            />
            <canvas
                ref={drawingCanvasRef}
                className="absolute top-0 left-0 cursor-crosshair"
                style={{ zIndex: 2 }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
            />
        </div>
    );
};