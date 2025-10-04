import React from 'react';
import { Brush, Eraser, Trash2 } from 'lucide-react'; // Assuming lucide-react for icons

interface MaskingControlsProps {
    tool: 'brush' | 'eraser';
    setTool: (tool: 'brush' | 'eraser') => void;
    brushSize: number;
    setBrushSize: (size: number) => void;
    onClearMask: () => void;
}

export const MaskingControls: React.FC<MaskingControlsProps> = ({
    tool,
    setTool,
    brushSize,
    setBrushSize,
    onClearMask,
}) => {
    return (
        <div className="bg-dark-surface rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold text-dark-text-primary">Masking Tools</h3>

            {/* Tool Selector */}
            <div className="grid grid-cols-3 gap-2">
                <button
                    onClick={() => setTool('brush')}
                    className={`flex flex-col items-center p-2 rounded-md transition-colors ${
                        tool === 'brush'
                        ? 'bg-brand-primary text-white'
                        : 'bg-dark-bg hover:bg-dark-bg/70'
                    }`}
                >
                    <Brush size={24} />
                    <span className="text-xs mt-1">Brush</span>
                </button>
                <button
                    onClick={() => setTool('eraser')}
                    className={`flex flex-col items-center p-2 rounded-md transition-colors ${
                        tool === 'eraser'
                        ? 'bg-brand-primary text-white'
                        : 'bg-dark-bg hover:bg-dark-bg/70'
                    }`}
                >
                    <Eraser size={24} />
                    <span className="text-xs mt-1">Eraser</span>
                </button>
                 <button
                    onClick={onClearMask}
                    className="flex flex-col items-center p-2 rounded-md transition-colors bg-dark-bg hover:bg-dark-bg/70"
                >
                    <Trash2 size={24} />
                    <span className="text-xs mt-1">Clear</span>
                </button>
            </div>

            {/* Brush Size Slider */}
            <div className="space-y-2">
                <label htmlFor="brush-size" className="text-sm font-medium text-dark-text-secondary">
                    Brush Size: <span className="font-bold text-dark-text-primary">{brushSize}</span>
                </label>
                <input
                    id="brush-size"
                    type="range"
                    min="1"
                    max="100"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-brand-primary"
                />
            </div>
        </div>
    );
};