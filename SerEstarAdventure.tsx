import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Map as MapIcon, 
  Sword, 
  Shield, 
  Trophy, 
  Heart, 
  MapPin, 
  Clock, 
  User, 
  ChevronRight, 
  RotateCcw,
  Star,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Types ---
interface Level {
  id: number;
  title: string;
  armTitle: string;
  description: string;
  armDescription: string;
  icon: React.ReactNode;
  questions: Question[];
}

interface Question {
  id: number;
  sentence: string; // Spanish sentence with blank
  translation: string; // Armenian translation
  options: string[]; // Options (e.g., ["soy", "estoy"])
  correct: string;
  explanation: string; // Armenian explanation of why ser or estar
}

// --- Data ---
const LEVELS: Level[] = [
  {
    id: 1,
    title: "The Identity Gate",
    armTitle: "Ինքնության Դարպասներ",
    description: "Who are you? Focus on identity and origin using 'Ser'.",
    armDescription: "Ո՞վ ես դու: Կենտրոնացիր ինքնության և ծագման վրա՝ օգտագործելով 'Ser' բայը:",
    icon: <User className="w-8 h-8" />,
    questions: [
      {
        id: 101,
        sentence: "Yo ____ estudiante.",
        translation: "Ես ուսանող եմ:",
        options: ["soy", "estoy"],
        correct: "soy",
        explanation: "Մասնագիտությունը կամ կարգավիճակը նկարագրելիս օգտագործում ենք 'Ser':"
      },
      {
        id: 102,
        sentence: "Nosotros ____ de Armenia.",
        translation: "Մենք Հայաստանից ենք:",
        options: ["somos", "estamos"],
        correct: "somos",
        explanation: "Ծագումը (origin) նշելու համար միշտ օգտագործում ենք 'Ser':"
      }
    ]
  },
  {
    id: 2,
    title: "The Bridge of Moods",
    armTitle: "Տրամադրության Կամուրջ",
    description: "How are you feeling? Focus on states and moods using 'Estar'.",
    armDescription: "Ինչպե՞ս ես քեզ զգում: Կենտրոնացիր վիճակների և տրամադրության վրա՝ օգտագործելով 'Estar' բայը:",
    icon: <Heart className="w-8 h-8" />,
    questions: [
      {
        id: 201,
        sentence: "Ella ____ muy feliz hoy.",
        translation: "Նա այսօր շատ երջանիկ է:",
        options: ["es", "está"],
        correct: "está",
        explanation: "Ժամանակավոր զգացմունքների և տրամադրության համար օգտագործում ենք 'Estar':"
      },
      {
        id: 202,
        sentence: "Yo ____ cansado.",
        translation: "Ես հոգնած եմ:",
        options: ["soy", "estoy"],
        correct: "estoy",
        explanation: "Ֆիզիկական վիճակը (հոգնածություն) ժամանակավոր է, ուստի՝ 'Estar':"
      }
    ]
  },
  {
    id: 3,
    title: "The Map Crossroads",
    armTitle: "Քարտեզի Խաչմերուկ",
    description: "Where is everything? Focus on location using 'Estar'.",
    armDescription: "Որտե՞ղ է ամեն ինչ: Կենտրոնացիր գտնվելու վայրի վրա՝ օգտագործելով 'Estar' բայը:",
    icon: <MapPin className="w-8 h-8" />,
    questions: [
      {
        id: 301,
        sentence: "Madrid ____ en España.",
        translation: "Մադրիդը Իսպանիայում է:",
        options: ["es", "está"],
        correct: "está",
        explanation: "Անկախ նրանից՝ վայրը մշտական է, թե ժամանակավոր, գտնվելու վայրի համար օգտագործում ենք 'Estar':"
      },
      {
        id: 302,
        sentence: "¿Dónde ____ tú?",
        translation: "Որտե՞ղ ես դու:",
        options: ["eres", "estás"],
        correct: "estás",
        explanation: "Գտնվելու վայրի մասին հարցնելիս օգտագործում ենք 'Estar':"
      }
    ]
  },
  {
    id: 4,
    title: "The Clock Tower",
    armTitle: "Ժամացույցի Աշտարակ",
    description: "What time is it? Focus on time and permanent traits using 'Ser'.",
    armDescription: "Ժամը քանիսն է: Կենտրոնացիր ժամանակի և մշտական հատկանիշների վրա՝ օգտագործելով 'Ser' բայը:",
    icon: <Clock className="w-8 h-8" />,
    questions: [
      {
        id: 401,
        sentence: "____ las tres de la tarde.",
        translation: "Ցերեկվա ժամը երեքն է:",
        options: ["Son", "Están"],
        correct: "Son",
        explanation: "Ժամանակը նշելու համար միշտ օգտագործում ենք 'Ser':"
      },
      {
        id: 402,
        sentence: "El cielo ____ azul.",
        translation: "Երկինքը կապույտ է:",
        options: ["es", "está"],
        correct: "es",
        explanation: "Մշտական հատկանիշների (գույն, բնույթ) համար օգտագործում ենք 'Ser':"
      }
    ]
  }
];

// --- Components ---

export default function SerEstarAdventure() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const level = LEVELS[currentLevel];
  const question = level?.questions[currentQuestion];

  const handleAnswer = (option: string) => {
    if (showFeedback) return;

    setSelectedOption(option);
    const correct = option === question.correct;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setScore(s => s + 10);
    } else {
      setLives(l => l - 1);
      if (lives <= 1) {
        setGameStatus('lost');
      }
    }
  };

  const handleNext = () => {
    setShowFeedback(false);
    setSelectedOption(null);
    if (currentQuestion + 1 < level.questions.length) {
      setCurrentQuestion(q => q + 1);
    } else if (currentLevel + 1 < LEVELS.length) {
      setCurrentLevel(l => l + 1);
      setCurrentQuestion(0);
    } else {
      setGameStatus('won');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const restartGame = () => {
    setCurrentLevel(0);
    setCurrentQuestion(0);
    setSelectedOption(null);
    setScore(0);
    setLives(3);
    setGameStatus('playing');
    setShowFeedback(false);
  };

  if (gameStatus === 'won') {
    return (
      <div className="min-h-screen bg-emerald-950 flex items-center justify-center p-6 font-sans text-white">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-emerald-900/50 border-2 border-emerald-500 rounded-[3rem] p-12 text-center shadow-2xl space-y-8"
        >
          <Trophy className="w-32 h-32 text-yellow-400 mx-auto animate-bounce" />
          <h1 className="text-5xl font-black uppercase tracking-tighter italic">Հանճարեղ է!</h1>
          <p className="text-xl font-bold uppercase tracking-widest text-emerald-300">
            Դուք անցաք Բայերի Հովիտը
          </p>
          <div className="text-4xl font-black">Միավորներ: {score}</div>
          <button 
            onClick={restartGame}
            className="w-full py-5 bg-emerald-500 rounded-full font-black text-2xl uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20"
          >
            Նորից սկսել <RotateCcw className="inline-block ml-2" />
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameStatus === 'lost') {
    return (
      <div className="min-h-screen bg-rose-950 flex items-center justify-center p-6 font-sans text-white">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-rose-900/50 border-2 border-rose-500 rounded-[3rem] p-12 text-center shadow-2xl space-y-8"
        >
          <Shield className="w-32 h-32 text-rose-500 mx-auto" />
          <h1 className="text-5xl font-black uppercase tracking-tighter italic">Խաղն Ավարտվեց</h1>
          <p className="text-xl font-bold uppercase tracking-widest text-rose-300">
            Կյանքերը սպառվեցին
          </p>
          <button 
            onClick={restartGame}
            className="w-full py-5 bg-rose-600 rounded-full font-black text-2xl uppercase tracking-widest hover:bg-rose-500 transition-all shadow-xl shadow-rose-500/20"
          >
            Փորձել նորից <RotateCcw className="inline-block ml-2" />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-8">
        
        {/* Header / HUD */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white/5 p-6 rounded-[2.5rem] border border-white/10 shadow-xl">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-sky-500/20 rounded-2xl text-sky-400">
                <Compass className="w-6 h-6 animate-spin-slow" />
             </div>
             <div>
               <h1 className="text-xl font-black uppercase italic leading-none">Ser vs Estar</h1>
               <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Adventure Quest</p>
             </div>
          </div>

          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-rose-500/20 px-4 py-2 rounded-full border border-rose-500/30">
               {[...Array(3)].map((_, i) => (
                 <Heart key={i} className={`w-5 h-5 ${i < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-700'}`} />
               ))}
            </div>
            <div className="flex items-center gap-2 bg-yellow-500/20 px-6 py-2 rounded-full border border-yellow-500/30 font-black text-yellow-400">
               <Star className="w-5 h-5 fill-yellow-500" /> {score}
            </div>
          </div>
        </div>

        {/* Quest Progression */}
        <div className="hidden md:flex justify-between items-center px-4 relative">
           <div className="absolute top-1/2 left-0 w-full h-1 bg-white/10 -z-10" />
           {LEVELS.map((l, i) => (
             <div 
               key={l.id} 
               className={`w-12 h-12 rounded-full flex items-center justify-center transition-all border-2 ${
                 i === currentLevel 
                 ? 'bg-sky-500 border-white scale-125 shadow-lg shadow-sky-500/50' 
                 : i < currentLevel 
                 ? 'bg-emerald-500 border-emerald-400 shadow-md shadow-emerald-500/20' 
                 : 'bg-slate-800 border-white/10 text-slate-600'
               }`}
             >
               {i < currentLevel ? <CheckCircle2 className="w-6 h-6" /> : i + 1}
             </div>
           ))}
        </div>

        {/* Main Stage */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentLevel}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="bg-white/5 border border-white/10 rounded-[4rem] p-8 md:p-12 shadow-2xl space-y-12"
            >
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="shrink-0 w-24 h-24 bg-gradient-to-br from-sky-400 to-indigo-600 rounded-[2rem] flex items-center justify-center shadow-lg transform -rotate-6">
                  {level.icon}
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-4xl font-black uppercase italic tracking-tighter text-sky-400">{level.armTitle}</h2>
                  <p className="text-lg font-bold text-slate-300 italic">{level.armDescription}</p>
                </div>
              </div>

              {/* Question Box */}
              <div className="space-y-8">
                <div className="bg-slate-900 border-2 border-white/5 p-10 rounded-[3rem] text-center space-y-6 relative group overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-sky-500/50 to-transparent" />
                   <p className="text-sm uppercase font-black tracking-[0.5em] text-slate-500">Իսպաներեն Նախադասություն</p>
                   <h3 className="text-4xl md:text-6xl font-black italic tracking-tighter">
                     {question.sentence.replace('____', '_____')}
                   </h3>
                   <div className="inline-block px-8 py-3 bg-white/5 rounded-2xl border border-white/10">
                      <p className="text-2xl font-bold italic text-sky-200">{question.translation}</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {question.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(opt)}
                      className={`group p-8 rounded-[2.5rem] font-black text-3xl uppercase tracking-tighter transition-all border-4 ${
                        showFeedback 
                        ? opt === question.correct 
                          ? 'bg-emerald-500 border-emerald-400 text-white' 
                          : selectedOption === opt
                            ? 'bg-rose-500 border-rose-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-700'
                        : 'bg-white/10 border-transparent hover:bg-sky-500 hover:scale-[1.02] shadow-xl active:scale-95'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Feedback Overlay */}
          <AnimatePresence>
            {showFeedback && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`mt-6 p-8 rounded-[3rem] border-4 text-center space-y-4 shadow-2xl ${
                  isCorrect 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}
              >
                <div className="flex items-center justify-center gap-3 text-3xl font-black uppercase italic">
                  {isCorrect ? <Star className="fill-emerald-400" /> : <Shield />}
                  {isCorrect ? "Գերազանց է!" : "Սխալ Է"}
                </div>
                <p className="text-xl font-bold text-white max-w-2xl mx-auto">{question.explanation}</p>
                <button 
                  onClick={handleNext}
                  className="px-12 py-4 bg-white text-slate-900 rounded-full font-black text-xl uppercase tracking-widest flex items-center gap-2 mx-auto hover:bg-sky-100 transition-all"
                >
                  Հաջորդը <ChevronRight />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Add these to index.css if not present
// @keyframes spin-slow {
//   from { transform: rotate(0deg); }
//   to { transform: rotate(360deg); }
// }
// .animate-spin-slow {
//   animation: spin-slow 8s linear infinite;
// }
