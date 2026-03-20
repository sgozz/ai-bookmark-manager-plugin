import { useState } from 'react';

interface OnboardingWizardProps {
  onComplete: () => void;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [geminiKey, setGeminiKey] = useState('');

  const steps = [
    // Welcome
    <div key="welcome" className="flex flex-col items-center text-center px-6">
      <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      </div>
      <h2 className="text-lg font-bold text-gray-900">AI Bookmark Manager</h2>
      <p className="text-sm text-gray-500 mt-2">
        Your bookmarks, organized automatically by AI. Save pages manually or let the extension detect what matters to you.
      </p>
    </div>,

    // API Key
    <div key="apikey" className="px-6">
      <h2 className="text-base font-bold text-gray-900 mb-1">Connect AI</h2>
      <p className="text-xs text-gray-500 mb-4">
        Add a Gemini API key for smart classification. Free tier: 15 requests/min, 1000/day. Without a key, a local heuristic will be used.
      </p>
      <label className="block">
        <span className="text-xs text-gray-600">Gemini API Key (optional)</span>
        <input
          type="password"
          value={geminiKey}
          onChange={(e) => setGeminiKey(e.target.value)}
          placeholder="AIza..."
          className="mt-1 w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />
      </label>
      <a
        href="https://aistudio.google.com/apikey"
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-indigo-500 hover:underline mt-2 inline-block"
      >
        Get a free API key
      </a>
    </div>,

    // Done
    <div key="done" className="flex flex-col items-center text-center px-6">
      <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="text-lg font-bold text-gray-900">You're all set!</h2>
      <p className="text-sm text-gray-500 mt-2">
        Click the + button or press Ctrl+Shift+B to save any page. Auto-save will learn your interests over time.
      </p>
    </div>,
  ];

  async function handleNext() {
    if (step === 1 && geminiKey) {
      await browser.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload: { geminiApiKey: geminiKey },
      });
    }

    if (step === steps.length - 1) {
      await browser.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload: { onboardingCompleted: true },
      });
      onComplete();
    } else {
      setStep(step + 1);
    }
  }

  return (
    <div className="flex flex-col h-[500px] bg-white">
      <div className="flex-1 flex items-center justify-center">
        {steps[step]}
      </div>

      {/* Navigation */}
      <div className="px-6 py-4 border-t border-gray-100">
        <div className="flex justify-between items-center">
          {/* Dots */}
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  i === step ? 'bg-indigo-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            {step === 1 && (
              <button
                onClick={() => setStep(step + 1)}
                className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700"
              >
                Skip
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-500 hover:bg-indigo-600 rounded-lg transition-colors"
            >
              {step === steps.length - 1 ? 'Get Started' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
