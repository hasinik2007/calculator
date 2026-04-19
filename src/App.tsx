/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Delete, 
  History, 
  RotateCcw, 
  X, 
  ChevronLeft,
  Settings,
  Scale,
  Equal
} from 'lucide-react';

// --- Types ---

type Operation = '+' | '-' | '*' | '/' | null;

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

// --- Components ---

const Calculator = () => {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [isWaitingForOperand, setIsWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const displayRef = useRef<HTMLDivElement>(null);

  // --- Logic ---

  const calculate = useCallback((first: number, second: number, op: Operation): number => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return first / second;
      default: return second;
    }
  }, []);

  const handleDigit = useCallback((digit: string) => {
    if (isWaitingForOperand) {
      setDisplay(digit);
      setIsWaitingForOperand(false);
    } else {
      setDisplay(prev => (prev === '0' ? digit : prev + digit));
    }
  }, [isWaitingForOperand]);

  const handleDecimal = useCallback(() => {
    if (isWaitingForOperand) {
      setDisplay('0.');
      setIsWaitingForOperand(false);
    } else if (!display.includes('.')) {
      setDisplay(prev => prev + '.');
    }
  }, [display, isWaitingForOperand]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setPrevValue(null);
    setOperation(null);
    setIsWaitingForOperand(false);
  }, []);

  const handleToggleSign = useCallback(() => {
    setDisplay(prev => (parseFloat(prev) * -1).toString());
  }, []);

  const handlePercent = useCallback(() => {
    setDisplay(prev => (parseFloat(prev) / 100).toString());
  }, []);

  const handleBackspace = useCallback(() => {
    if (isWaitingForOperand) return;
    setDisplay(prev => {
      if (prev.length === 1 || (prev.length === 2 && prev.startsWith('-'))) return '0';
      return prev.slice(0, -1);
    });
  }, [isWaitingForOperand]);

  const handleOperation = useCallback((nextOp: Operation) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operation) {
      const result = calculate(prevValue, inputValue, operation);
      setPrevValue(result);
      setDisplay(result.toString().slice(0, 12)); // Simple precision limit
    }

    setIsWaitingForOperand(true);
    setOperation(nextOp);
  }, [display, prevValue, operation, calculate]);

  const handleEqual = useCallback(() => {
    const inputValue = parseFloat(display);

    if (prevValue !== null && operation) {
      const result = calculate(prevValue, inputValue, operation);
      
      // Add to history
      const formattedResult = result.toString().slice(0, 12);
      const expression = `${prevValue} ${operation} ${inputValue}`;
      setHistory(prev => [{
        id: Math.random().toString(36).substr(2, 9),
        expression,
        result: formattedResult,
        timestamp: Date.now()
      }, ...prev].slice(0, 50));

      setDisplay(formattedResult);
      setPrevValue(null);
      setOperation(null);
      setIsWaitingForOperand(true);
    }
  }, [display, prevValue, operation, calculate]);

  // --- Keyboard Support ---

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      if (e.key === '.') handleDecimal();
      if (e.key === '+') handleOperation('+');
      if (e.key === '-') handleOperation('-');
      if (e.key === '*') handleOperation('*');
      if (e.key === '/') handleOperation('/');
      if (e.key === 'Enter' || e.key === '=') handleEqual();
      if (e.key === 'Backspace') handleBackspace();
      if (e.key === 'Escape') handleClear();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleDecimal, handleOperation, handleEqual, handleBackspace, handleClear]);

  // --- Render Helpers ---

  const formatDisplay = (val: string) => {
    if (val === 'NaN') return 'Error';
    if (val === 'Infinity') return 'Infinity';
    return val;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#000000] font-sans p-4 select-none relative overflow-hidden">
      {/* Decorative Brand Elements from Design */}
      <div className="absolute top-10 left-16 text-[11px] uppercase tracking-[4px] text-white/50 font-bold hidden sm:block">
        Precision Compute // MK-01
      </div>
      <div className="absolute top-10 right-16 w-3 h-3 bg-[#FF9F0A] rounded-full hidden sm:block" />

      {/* Developer Credit */}
      <div className="absolute bottom-10 left-16 text-[10px] uppercase tracking-[3px] text-white/30 font-medium hidden sm:block">
        Developed by Hasini
      </div>

      {/* Main Calculator Frame */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative w-full max-w-[900px] h-auto aspect-[900/680] max-h-[680px] grid grid-rows-[1.5fr_4fr] gap-5"
      >
        {/* Display Container */}
        <div className="flex flex-col items-end justify-end px-5">
          <AnimatePresence mode="popLayout">
            {operation ? (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 0.4, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-2xl text-white tracking-[1px] font-light mb-2"
              >
                {prevValue} {operation} {isWaitingForOperand ? '' : display}
              </motion.div>
            ) : (
              <div className="h-9" /> // Placeholder to prevent jump
            )}
          </AnimatePresence>
          <div 
            className="font-bold text-white tracking-[-6px] leading-[0.9] text-right w-full overflow-hidden whitespace-nowrap"
            style={{ fontSize: display.length > 5 ? '100px' : '160px' }}
          >
            {formatDisplay(display)}
          </div>
        </div>

        {/* Button Grid */}
        <div className="grid grid-cols-4 grid-rows-5 gap-3">
          {/* Row 1 */}
          <CalcButton label="AC" onClick={handleClear} type="action" variant="secondary" />
          <CalcButton label="+/-" onClick={handleToggleSign} type="action" variant="secondary" />
          <CalcButton label="%" onClick={handlePercent} type="action" variant="secondary" />
          <CalcButton label="÷" onClick={() => handleOperation('/')} type="operator" active={operation === '/'} />

          {/* Row 2 */}
          <CalcButton label="7" onClick={() => handleDigit('7')} />
          <CalcButton label="8" onClick={() => handleDigit('8')} />
          <CalcButton label="9" onClick={() => handleDigit('9')} />
          <CalcButton label="×" onClick={() => handleOperation('*')} type="operator" active={operation === '*'} />

          {/* Row 3 */}
          <CalcButton label="4" onClick={() => handleDigit('4')} />
          <CalcButton label="5" onClick={() => handleDigit('5')} />
          <CalcButton label="6" onClick={() => handleDigit('6')} />
          <CalcButton label="−" onClick={() => handleOperation('-')} type="operator" active={operation === '-'} />

          {/* Row 4 */}
          <CalcButton label="1" onClick={() => handleDigit('1')} />
          <CalcButton label="2" onClick={() => handleDigit('2')} />
          <CalcButton label="3" onClick={() => handleDigit('3')} />
          <CalcButton label="+" onClick={() => handleOperation('+')} type="operator" active={operation === '+'} />

          {/* Row 5 */}
          <CalcButton label="0" onClick={() => handleDigit('0')} span={2} align="start" />
          <CalcButton label="." onClick={handleDecimal} />
          <CalcButton label="=" onClick={handleEqual} type="operator" />
        </div>

        {/* History Toggle Button (Subtle) */}
        <button
          onClick={() => setShowHistory(true)}
          className="absolute -bottom-12 right-0 text-white/20 hover:text-white/50 transition-colors flex items-center gap-2 text-xs uppercase tracking-widest"
        >
          <History size={14} /> History
        </button>

        {/* History Sidebar - Rethemed for Bold Design */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute inset-0 bg-black z-50 p-10 flex flex-col border-l border-white/10"
            >
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-white text-2xl font-bold uppercase tracking-tighter">
                  Log
                </h3>
                <button onClick={() => setShowHistory(false)} className="text-white/40 hover:text-white transition-colors">
                  <X size={32} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-8 no-scrollbar pr-4">
                {history.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-white/10">
                    <History size={64} className="mb-4" />
                    <p className="text-sm uppercase tracking-widest font-bold">No entries</p>
                  </div>
                ) : (
                  history.map(item => (
                    <motion.div 
                      key={item.id} 
                      className="border-b border-white/5 pb-6"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="text-sm text-white/40 uppercase tracking-widest font-medium mb-1 font-mono">{item.expression}</div>
                      <div className="text-4xl text-white font-bold tracking-tighter font-mono">{item.result}</div>
                    </motion.div>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <button 
                  onClick={() => setHistory([])}
                  className="mt-8 py-5 text-white/30 hover:text-white transition-all text-xs font-bold uppercase tracking-[4px] border border-white/10"
                >
                  Clear All
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

interface ButtonProps {
  label: string;
  onClick: () => void;
  type?: 'number' | 'operator' | 'action';
  variant?: 'primary' | 'secondary';
  span?: number;
  active?: boolean;
  align?: 'center' | 'start';
}

const CalcButton = ({ label, onClick, type = 'number', variant = 'primary', span = 1, active = false, align = 'center' }: ButtonProps) => {
  const getStyles = () => {
    const base = "h-full rounded-xl flex items-center transition-opacity active:opacity-70 font-semibold select-none";
    
    // Operator style
    if (type === 'operator') {
      return `${base} bg-[#FF9F0A] text-white text-[40px] justify-center`;
    }

    // Function/Action style
    if (variant === 'secondary') {
      return `${base} bg-[#A5A5A5] text-black text-[20px] uppercase tracking-widest justify-center`;
    }

    // Default Number style
    return `${base} bg-[#1C1C1E] text-white text-[32px] ${align === 'start' ? 'justify-start pl-12' : 'justify-center'}`;
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`${getStyles()} ${span === 2 ? 'col-span-2' : ''}`}
    >
      <span>{label}</span>
    </motion.button>
  );
};

export default function App() {
  return <Calculator />;
}
