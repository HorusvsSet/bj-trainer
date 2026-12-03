import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getBestAction, actionToText, actionToSymbol } from '../engine/basicStrategy';
import { getDefaultRules, RulePresets } from '../engine/rules';

const GameContext = createContext(null);

// LocalStorage keys
const STORAGE_KEYS = {
  RULES: 'bj_rules',
  STATS: 'bj_stats',
  SETTINGS: 'bj_settings',
};

export function GameProvider({ children }) {
  // Rules state
  const [rules, setRules] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RULES);
      return saved ? JSON.parse(saved) : getDefaultRules();
    } catch {
      return getDefaultRules();
    }
  });

  // Stats state: { category: { correct, incorrect, streak, bestStreak } }
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STATS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Settings
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved ? JSON.parse(saved) : {
        showHint: false,
        autoNext: false,
        soundEnabled: true,
      };
    } catch {
      return {
        showHint: false,
        autoNext: false,
        soundEnabled: true,
      };
    }
  });

  // Current quiz state
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [lastAnswer, setLastAnswer] = useState(null); // { action, correct, timestamp }
  const [hintVisible, setHintVisible] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Generate a random quiz question for a category
  const generateQuiz = useCallback((category) => {
    const scenarios = getScenariosForCategory(category, rules);
    const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];

    const correctAction = getBestAction(scenario.playerCards, scenario.dealerUpcard, rules);

    return {
      ...scenario,
      correctAction,
      category,
      id: Date.now(),
    };
  }, [rules]);

  // Get scenarios for each category
  function getScenariosForCategory(category, rules) {
    const scenarios = [];
    const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
    const dealerUpcards = ['2','3','4','5','6','7','8','9','10','A'];

    switch (category) {
      case 'hard':
        // Hard totals 5-16 (17+ is always stand)
        for (let total = 5; total <= 16; total++) {
          for (const upcard of dealerUpcards) {
            // Generate card combinations that make this total
            const combos = getHardCombos(total);
            for (const combo of combos) {
              scenarios.push({
                playerCards: combo.map(r => ({ rank: r })),
                dealerUpcard: upcard,
                description: `Hard ${total} vs ${upcard}`,
              });
            }
          }
        }
        break;

      case 'soft':
        // Soft totals 13-20 (A,2 through A,9)
        for (let total = 13; total <= 20; total++) {
          for (const upcard of dealerUpcards) {
            const secondCard = total - 11; // Ace = 11
            if (secondCard >= 2 && secondCard <= 9) {
              scenarios.push({
                playerCards: [{ rank: 'A' }, { rank: String(secondCard) }],
                dealerUpcard: upcard,
                description: `Soft ${total} (A,${secondCard}) vs ${upcard}`,
              });
            }
          }
        }
        break;

      case 'splits':
        const pairs = ['A','2','3','4','5','6','7','8','9','10'];
        for (const pair of pairs) {
          for (const upcard of dealerUpcards) {
            // Skip 10,10 (always stand) - but include for practice
            scenarios.push({
              playerCards: [{ rank: pair }, { rank: pair }],
              dealerUpcard: upcard,
              description: `${pair},${pair} vs ${upcard}`,
            });
          }
        }
        break;

      case 'surrender':
        // Only scenarios where surrender is correct
        const surrenderTotals = [14, 15, 16, 17];
        for (const total of surrenderTotals) {
          for (const upcard of dealerUpcards) {
            const combos = getHardCombos(total);
            for (const combo of combos) {
              scenarios.push({
                playerCards: combo.map(r => ({ rank: r })),
                dealerUpcard: upcard,
                description: `Hard ${total} vs ${upcard}`,
              });
            }
          }
        }
        break;

      case 'general':
      default:
        // Mix of all - generate from all categories
        return [
          ...getScenariosForCategory('hard', rules),
          ...getScenariosForCategory('soft', rules),
          ...getScenariosForCategory('splits', rules),
        ];
    }

    return scenarios;
  }

  function getHardCombos(total) {
    const combos = [];
    const ranks = ['2','3','4','5','6','7','8','9','10'];

    // Two card combos
    for (let i = 0; i < ranks.length; i++) {
      for (let j = i; j < ranks.length; j++) {
        const v1 = parseInt(ranks[i], 10);
        const v2 = parseInt(ranks[j], 10);
        if (v1 + v2 === total) {
          combos.push([ranks[i], ranks[j]]);
        }
      }
    }

    // Three card combos for higher totals
    if (total >= 12) {
      for (let i = 0; i < ranks.length; i++) {
        for (let j = i; j < ranks.length; j++) {
          for (let k = j; k < ranks.length; k++) {
            const v1 = parseInt(ranks[i], 10);
            const v2 = parseInt(ranks[j], 10);
            const v3 = parseInt(ranks[k], 10);
            if (v1 + v2 + v3 === total) {
              combos.push([ranks[i], ranks[j], ranks[k]]);
            }
          }
        }
      }
    }

    return combos.length > 0 ? combos : [[String(total > 10 ? 10 : total), String(total > 10 ? total - 10 : '2')]];
  }

  // Start a new quiz
  const startQuiz = useCallback((category) => {
    const quiz = generateQuiz(category);
    setCurrentQuiz(quiz);
    setLastAnswer(null);
    setHintVisible(false);
  }, [generateQuiz]);

  // Submit answer
  const submitAnswer = useCallback((action) => {
    if (!currentQuiz) return;

    const correct = action === currentQuiz.correctAction.action;
    const category = currentQuiz.category;

    setLastAnswer({
      action,
      correct,
      correctAction: currentQuiz.correctAction.action,
      timestamp: Date.now(),
    });

    // Update stats
    setStats(prev => {
      const catStats = prev[category] || { correct: 0, incorrect: 0, streak: 0, bestStreak: 0, total: 0 };
      const newStats = { ...catStats };

      if (correct) {
        newStats.correct++;
        newStats.streak++;
        newStats.bestStreak = Math.max(newStats.bestStreak, newStats.streak);
      } else {
        newStats.incorrect++;
        newStats.streak = 0;
      }
      newStats.total++;

      return { ...prev, [category]: newStats };
    });

    return { correct, correctAction: currentQuiz.correctAction.action };
  }, [currentQuiz]);

  // Next question
  const nextQuestion = useCallback(() => {
    if (currentQuiz) {
      startQuiz(currentQuiz.category);
    }
  }, [currentQuiz, startQuiz]);

  // Apply preset
  const applyPreset = useCallback((presetKey) => {
    setRules(RulePresets[presetKey] || getDefaultRules());
  }, []);

  // Update single rule
  const updateRule = useCallback((key, value) => {
    setRules(prev => ({ ...prev, [key]: value }));
  }, []);

  // Reset stats
  const resetStats = useCallback((category) => {
    if (category) {
      setStats(prev => {
        const next = { ...prev };
        delete next[category];
        return next;
      });
    } else {
      setStats({});
    }
  }, []);

  // Toggle setting
  const toggleSetting = useCallback((key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Get stats for category
  const getCategoryStats = useCallback((category) => {
    return stats[category] || { correct: 0, incorrect: 0, streak: 0, bestStreak: 0, total: 0 };
  }, [stats]);

  // Get overall stats
  const getOverallStats = useCallback(() => {
    let total = 0, correct = 0, incorrect = 0;
    Object.values(stats).forEach(s => {
      total += s.total || 0;
      correct += s.correct || 0;
      incorrect += s.incorrect || 0;
    });
    return { total, correct, incorrect, accuracy: total > 0 ? (correct / total * 100).toFixed(1) : 0 };
  }, [stats]);

  return (
    <GameContext.Provider value={{
      rules,
      settings,
      currentQuiz,
      lastAnswer,
      hintVisible,
      setHintVisible,
      startQuiz,
      submitAnswer,
      nextQuestion,
      applyPreset,
      updateRule,
      resetStats,
      toggleSetting,
      getCategoryStats,
      getOverallStats,
      actionToText: (action) => actionToText(action, rules),
      actionToSymbol: (action) => actionToSymbol(action),
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}