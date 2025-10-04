import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { MultiImageUploader } from './components/MultiImageUploader';
import { ControlPanel } from './components/ControlPanel';
import { ResultView } from './components/ResultView';
import { editImageWithGemini } from './services/geminiService';
import { EditMode, GeminiPart } from './types';
import { PROMPT_TEMPLATES } from './constants';
import { useLocalization } from './contexts/LocalizationContext';
import { useApiKey } from './contexts/ApiKeyContext';
import { ApiKeyManager } from './components/ApiKeyManager';
import { EditorCanvas } from './components/EditorCanvas';
import { MaskingControls } from './components/MaskingControls';
import { InspirationPanel } from './components/InspirationPanel';
import { TrendingPrompt } from './prompts/trending';

const App: React.FC = () => {
    const { locale } = useLocalization();
    const { apiKey } = useApiKey();
    const [sourceImages, setSourceImages] = useState<File[]>([]);
    const [sourceImageUrls, setSourceImageUrls] = useState<string[]>([]);
    const [editMode, setEditMode] = useState<EditMode>(EditMode.RemoveObject);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<GeminiPart[] | null>(null);

    // Masking state
    const [maskBlob, setMaskBlob] = useState<Blob | null>(null);
    const [maskTool, setMaskTool] = useState<'brush' | 'eraser'>('brush');
    const [brushSize, setBrushSize] = useState(30);
    const [clearMask, setClearMask] = useState(false);

    // Inspiration Panel state
    const [isInspirationOpen, setIsInspirationOpen] = useState(false);
    const isInspiredPrompt = useRef(false);


    useEffect(() => {
        // If a prompt was just selected from the inspiration panel, don't override it.
        if (isInspiredPrompt.current) {
            isInspiredPrompt.current = false;
            return;
        }
        // This effect updates the prompt based on the selected mode and number of images.
        const templates = PROMPT_TEMPLATES[locale];
        const modeTemplate = templates[editMode];

        let newPrompt = '';
        if (typeof modeTemplate === 'string') {
            newPrompt = modeTemplate;
        } else {
            // It's an object with single/multi templates
            newPrompt = sourceImages.length > 1 ? modeTemplate.multi : modeTemplate.single;
        }
        setPrompt(newPrompt);
        
    }, [locale, editMode, sourceImages.length]);
    
    const handleImageUpload = (files: FileList) => {
        const newImages = Array.from(files);
        setSourceImages(prev => [...prev, ...newImages]);
        
        const newUrls = newImages.map(file => URL.createObjectURL(file));
        setSourceImageUrls(prev => [...prev, ...newUrls]);

        setResult(null);
        setError(null);
    };

    const handleRemoveImage = (indexToRemove: number) => {
        // Revoke the object URL to prevent memory leaks
        URL.revokeObjectURL(sourceImageUrls[indexToRemove]);

        setSourceImages(prev => prev.filter((_, index) => index !== indexToRemove));
        setSourceImageUrls(prev => prev.filter((_, index) => index !== indexToRemove));
    };
    
    const handleModeChange = (mode: EditMode) => {
        setEditMode(mode);
    };

    const handleGenerate = useCallback(async () => {
        if (!apiKey) {
            setError("API Key is not set.");
            return;
        }
        if (sourceImages.length === 0) {
            setError("Please upload at least one source image.");
            return;
        }
        if (editMode === EditMode.EditWithMask && !maskBlob) {
            setError("Please mask an area on the image before generating.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const mask = editMode === EditMode.EditWithMask ? maskBlob : null;
            const resultParts = await editImageWithGemini(sourceImages, prompt, apiKey, mask);
            setResult(resultParts);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [sourceImages, prompt, apiKey, editMode, maskBlob]);

    const handleSelectPrompt = (prompt: TrendingPrompt) => {
        // Set the ref to true to prevent the useEffect from overwriting the prompt
        isInspiredPrompt.current = true;
        setPrompt(prompt.prompt);
        setEditMode(prompt.mode);
    };

    if (!apiKey) {
        return <ApiKeyManager />;
    }

    const isMaskingMode = editMode === EditMode.EditWithMask && sourceImageUrls.length > 0;

    return (
        <div className="min-h-screen bg-dark-bg text-dark-text-primary font-sans">
            <Header />
            <InspirationPanel
                isOpen={isInspirationOpen}
                onClose={() => setIsInspirationOpen(false)}
                onSelectPrompt={handleSelectPrompt}
            />
            <main className="container mx-auto p-4 md:p-6 lg:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-12">
                    {/* Left Column: Image Editor and Result */}
                    <div className="lg:col-span-2 space-y-6 md:space-y-8">
                        {isMaskingMode ? (
                             <div className="space-y-4">
                                <EditorCanvas
                                    imageUrl={sourceImageUrls[0]} // Masking only works on the first image for now
                                    brushSize={brushSize}
                                    tool={maskTool}
                                    onMaskChange={setMaskBlob}
                                    clearMask={clearMask}
                                    setClearMask={setClearMask}
                                />
                                <MaskingControls
                                    tool={maskTool}
                                    setTool={setMaskTool}
                                    brushSize={brushSize}
                                    setBrushSize={setBrushSize}
                                    onClearMask={() => setClearMask(true)}
                                />
                            </div>
                        ) : (
                            <MultiImageUploader
                                onImageUpload={handleImageUpload}
                                onImageRemove={handleRemoveImage}
                                imageUrls={sourceImageUrls}
                            />
                        )}
                        <ResultView resultParts={result} isLoading={isLoading} error={error} />
                    </div>

                    {/* Right Column: Controls */}
                    <div className="lg:col-span-1">
                        <ControlPanel
                            editMode={editMode}
                            onModeChange={handleModeChange}
                            prompt={prompt}
                            onPromptChange={setPrompt}
                            onGenerate={handleGenerate}
                            isLoading={isLoading}
                            isGenerateDisabled={sourceImages.length === 0 || (isMaskingMode && !maskBlob)}
                            onToggleInspiration={() => setIsInspirationOpen(true)}
                        />
                    </div>
                </div>
            </main>
            <footer className="bg-dark-surface/50 border-t border-dark-border py-4 md:py-6 mt-8 md:mt-12">
                <div className="container mx-auto px-4 md:px-8 text-center">
                    <p className="text-dark-text-secondary text-xs md:text-sm">
                        Design by <span className="text-brand-primary font-semibold">Knice</span> 2025
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default App;