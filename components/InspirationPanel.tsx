import React from 'react';
import { X } from 'lucide-react';
import { TRENDING_PROMPTS, TrendingPrompt } from '../prompts/trending';

interface InspirationPanelProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectPrompt: (prompt: TrendingPrompt) => void;
}

export const InspirationPanel: React.FC<InspirationPanelProps> = ({ isOpen, onClose, onSelectPrompt }) => {
    if (!isOpen) {
        return null;
    }

    const handleSelect = (prompt: TrendingPrompt) => {
        onSelectPrompt(prompt);
        onClose();
    };

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-gradient-to-br from-dark-surface to-dark-bg rounded-2xl border border-dark-border shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the panel
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 md:p-6 border-b border-dark-border flex-shrink-0">
                    <h2 className="text-xl md:text-2xl font-bold text-dark-text-primary">✨ Inspiration for You</h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full text-dark-text-secondary hover:bg-dark-bg hover:text-white transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content Grid */}
                <div className="p-4 md:p-6 overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                        {TRENDING_PROMPTS.map((prompt) => (
                            <div
                                key={prompt.title}
                                className="bg-dark-bg rounded-xl overflow-hidden group cursor-pointer transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-primary/20 transition-all duration-300"
                                onClick={() => handleSelect(prompt)}
                            >
                                <div className="relative h-40">
                                    <img
                                        src={prompt.imageUrl}
                                        alt={prompt.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                                    <h3 className="absolute bottom-0 left-0 p-3 text-lg font-bold text-white">
                                        {prompt.title}
                                    </h3>
                                </div>
                                <div className="p-3">
                                    <p className="text-xs text-dark-text-secondary line-clamp-2">
                                        {prompt.prompt}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};