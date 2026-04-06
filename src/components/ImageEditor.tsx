import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Wand2, Download, Trash2, Loader2, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { editImage } from '../lib/gemini';

interface ImageState {
  base64: string;
  mimeType: string;
  preview: string;
}

export default function ImageEditor() {
  const [originalImage, setOriginalImage] = useState<ImageState | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [instruction, setInstruction] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        setOriginalImage({
          base64,
          mimeType: file.type,
          preview: URL.createObjectURL(file),
        });
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  });

  const handleProcess = async () => {
    if (!originalImage || !instruction.trim()) return;

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Analyzing image and instructions...');

    const messages = [
      'Removing background...',
      'Cleaning up shadows...',
      'Adjusting lighting...',
      'Polishing product details...',
      'Finalizing your clean photo...',
    ];

    let messageIndex = 0;
    const interval = setInterval(() => {
      setStatusMessage(messages[messageIndex % messages.length]);
      messageIndex++;
    }, 2000);

    try {
      const result = await editImage(originalImage.base64, originalImage.mimeType, instruction);
      if (result.imageBase64) {
        setEditedImage(`data:${originalImage.mimeType};base64,${result.imageBase64}`);
      } else {
        setError('The AI processed your request but didn\'t return an image. Try a different instruction.');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong while processing the image.');
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  const handleDownload = () => {
    if (!editedImage) return;
    const link = document.createElement('a');
    link.href = editedImage;
    link.download = 'cleaned-product-photo.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setInstruction('');
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <header className="text-center space-y-2">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold tracking-tight text-slate-900"
        >
          PixelClean <span className="text-blue-600">AI</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-lg mx-auto"
        >
          Professional product photo editing with natural language. Just tell us what to do.
        </motion.p>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Upload / Original View */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-slate-400" />
              Original Photo
            </h2>
            {originalImage && (
              <button 
                onClick={reset}
                className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>

          {!originalImage ? (
            <div 
              {...getRootProps()} 
              className={`
                aspect-square rounded-2xl border-2 border-dashed transition-all cursor-pointer
                flex flex-col items-center justify-center p-12 text-center space-y-4
                ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300 bg-slate-50'}
              `}
            >
              <input {...getInputProps()} />
              <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-400">
                <Upload className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-medium text-slate-700">Drop your product photo here</p>
                <p className="text-sm text-slate-400">PNG, JPG or WebP up to 10MB</p>
              </div>
              <button className="px-6 py-2 bg-slate-900 text-white rounded-full text-sm font-medium hover:bg-slate-800 transition-colors">
                Select File
              </button>
            </div>
          ) : (
            <div className="relative group aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <img 
                src={originalImage.preview} 
                alt="Original" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <p className="text-white text-sm font-medium">Original Image</p>
              </div>
            </div>
          )}
        </section>

        {/* Edited View */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-blue-500" />
              Edited Result
            </h2>
            {editedImage && (
              <button 
                onClick={handleDownload}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            )}
          </div>

          <div className="aspect-square rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden relative flex items-center justify-center">
            <AnimatePresence mode="wait">
              {isProcessing ? (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center space-y-4 p-8 text-center"
                >
                  <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                  <div className="space-y-1">
                    <p className="font-medium text-slate-700">{statusMessage}</p>
                    <p className="text-xs text-slate-400">This may take a few seconds...</p>
                  </div>
                </motion.div>
              ) : editedImage ? (
                <motion.img 
                  key="edited"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  src={editedImage} 
                  alt="Edited" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-center p-8 space-y-2">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-slate-400">Processed image will appear here</p>
                </div>
              )}
            </AnimatePresence>

            {editedImage && !isProcessing && (
              <div className="absolute bottom-4 right-4">
                <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-lg">
                  <CheckCircle2 className="w-3 h-3" />
                  Cleaned
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Controls */}
      <section className="max-w-3xl mx-auto space-y-4">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="instructions" className="text-sm font-semibold text-slate-700 ml-1">
              Editing Instructions
            </label>
            <textarea
              id="instructions"
              placeholder="e.g., Remove the background and make it pure white, clean up the shadows, and enhance the colors."
              className="w-full min-h-[100px] p-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 placeholder:text-slate-400 transition-all resize-none"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              disabled={isProcessing}
            />
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </motion.div>
          )}

          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-2">
              <button 
                onClick={() => setInstruction('Remove background and make it pure white')}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full text-xs font-medium transition-colors"
                disabled={isProcessing}
              >
                Remove Background
              </button>
              <button 
                onClick={() => setInstruction('Clean up shadows and brighten the product')}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full text-xs font-medium transition-colors"
                disabled={isProcessing}
              >
                Fix Lighting
              </button>
            </div>
            <button
              onClick={handleProcess}
              disabled={!originalImage || !instruction.trim() || isProcessing}
              className={`
                px-8 py-3 rounded-full font-semibold flex items-center gap-2 transition-all
                ${!originalImage || !instruction.trim() || isProcessing
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/25 active:scale-95'}
              `}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Clean Photo
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      <footer className="text-center text-slate-400 text-xs pb-8">
        Powered by Gemini 2.5 Flash • Professional Product Photo Cleanup
      </footer>
    </div>
  );
}
