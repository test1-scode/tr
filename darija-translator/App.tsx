
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { TRANSLATION_MODES } from './constants';
import { translateText } from './services/translationService';
import SwapIcon from './components/SwapIcon';
import CopyIcon from './components/CopyIcon';
import Spinner from './components/Spinner';

const MAX_CHAR_LIMIT = 5000;

function App() {
  const [inputText, setInputText] = useState<string>('');
  const [outputText, setOutputText] = useState<string>('');
  const [currentModeId, setCurrentModeId] = useState<string>(TRANSLATION_MODES[0].id);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const currentMode = useMemo(() => 
    TRANSLATION_MODES.find(m => m.id === currentModeId) || TRANSLATION_MODES[0], 
    [currentModeId]
  );

  const handleTranslate = useCallback(async () => {
    if (!inputText.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setOutputText('');

    try {
      const translated = await translateText(inputText, currentMode.source, currentMode.target);
      setOutputText(translated);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isLoading, currentMode]);

  const handleSwap = useCallback(() => {
    const inverseMode = TRANSLATION_MODES.find(
      m => m.source === currentMode.target && m.target === currentMode.source
    );

    if (inverseMode) {
      setCurrentModeId(inverseMode.id);
    }

    setInputText(outputText);
    setOutputText(inputText);
    setError(null);
  }, [currentMode, inputText, outputText]);

  const handleCopy = useCallback(() => {
    if (outputText) {
      navigator.clipboard.writeText(outputText);
      setIsCopied(true);
    }
  }, [outputText]);

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (text.length <= MAX_CHAR_LIMIT) {
        setInputText(text);
    }
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans flex flex-col">
      <main className="container mx-auto p-4 flex flex-col flex-grow w-full max-w-5xl">
        <header className="text-center py-6">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-cyan-500">
            Darija Translator
          </h1>
          <p className="text-gray-400 mt-2">Instant translations between English, French, and Moroccan Darija.</p>
        </header>

        <div className="flex items-center justify-center my-6 space-x-2 md:space-x-4">
          <select 
            onChange={(e) => {
                setCurrentModeId(e.target.value);
                setError(null);
            }} 
            value={currentModeId}
            className="bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-teal-500 focus:outline-none transition"
            aria-label="Select translation direction"
          >
            {TRANSLATION_MODES.map(mode => (
              <option key={mode.id} value={mode.id}>{mode.label}</option>
            ))}
          </select>
          <button 
            onClick={handleSwap} 
            className="p-2 rounded-md bg-gray-700 hover:bg-gray-600 transition duration-200 text-gray-300 hover:text-white"
            aria-label="Swap languages"
          >
            <SwapIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-300 mb-2">{currentMode.source}</h2>
            <textarea
              value={inputText}
              onChange={handleInputChange}
              className="flex-grow bg-gray-700/50 text-white rounded-md p-3 resize-none focus:ring-2 focus:ring-teal-500 focus:outline-none placeholder-gray-500 text-lg"
              placeholder={`Enter ${currentMode.source} text...`}
            />
            <div className="text-right text-sm text-gray-500 mt-1">{inputText.length} / {MAX_CHAR_LIMIT}</div>
          </div>
          
          <div className="relative flex flex-col bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700 shadow-lg">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-gray-300">{currentMode.target}</h2>
                <button 
                    onClick={handleCopy} 
                    className="text-gray-400 hover:text-white transition-colors duration-200 px-3 py-1 rounded-md text-sm bg-gray-700/50 hover:bg-gray-700 disabled:opacity-50"
                    disabled={!outputText || isLoading}
                >
                  {isCopied ? 'Copied!' : <CopyIcon className="w-5 h-5 inline-block mr-1" />}
                </button>
            </div>
            <div className="flex-grow bg-gray-700/50 text-white rounded-md p-3 text-lg flex items-center justify-center">
              {isLoading ? (
                <div className="flex flex-col items-center text-gray-400">
                    <Spinner className="w-8 h-8"/>
                    <span className="mt-2">Translating...</span>
                </div>
              ) : outputText ? (
                <p className="whitespace-pre-wrap w-full h-full">{outputText}</p>
              ) : (
                <span className="text-gray-500">Translation will appear here...</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="py-6">
          {error && <p className="text-red-400 text-center mb-4">{error}</p>}
          <button
            onClick={handleTranslate}
            disabled={isLoading || !inputText.trim()}
            className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 px-4 rounded-lg text-xl transition-all duration-300 shadow-lg hover:shadow-teal-500/50 transform hover:-translate-y-1"
          >
            {isLoading ? 'Translating...' : 'Translate'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;
