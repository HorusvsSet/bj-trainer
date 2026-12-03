import { useGame } from '../context/GameContext';
import { useHaptic, useKeyboardShortcuts, usePullToRefreshBlock, useTouchOptimization } from '../hooks/useMobileEnhancements';
import './QuizCard.css';

const ACTION_BUTTONS = [
  { key: 'H', label: 'Pedir', short: 'H', color: 'primary' },
  { key: 'S', label: 'Plantarse', short: 'S', color: 'secondary' },
  { key: 'D', label: 'Doblar', short: 'D', color: 'success' },
  { key: 'P', label: 'Dividir', short: 'P', color: 'warning' },
  { key: 'R', label: 'Rendirse', short: 'R', color: 'danger' },
];

const KEY_MAP = { H: 'H', S: 'S', D: 'D', P: 'P', R: 'R' };

function cardRankToSymbol(rank) {
  const map = { 'J': 'J', 'Q': 'Q', 'K': 'K', 'A': 'A' };
  return map[rank] || rank;
}

function cardToEmoji(card) {
  const rank = cardRankToSymbol(card.rank);
  return rank;
}

export default function QuizCard({ category }) {
  const {
    currentQuiz,
    lastAnswer,
    hintVisible,
    setHintVisible,
    submitAnswer,
    nextQuestion,
    startQuiz,
    actionToText,
    actionToSymbol,
    getCategoryStats,
    settings,
  } = useGame();

  // Mobile enhancements
  const { hapticLight, hapticMedium, hapticSuccess, hapticError } = useHaptic();
  useKeyboardShortcuts(true, handleKeyboardAction);
  usePullToRefreshBlock(true);
  useTouchOptimization();

  const stats = getCategoryStats(category);

  // Start quiz on mount or category change
  if (!currentQuiz || currentQuiz.category !== category) {
    startQuiz(category);
    return null;
  }

  const { playerCards, dealerUpcard, correctAction, description } = currentQuiz;
  const isAnswered = !!lastAnswer;
  const isCorrect = lastAnswer?.correct;

  const handleAnswer = (action) => {
    if (isAnswered) return;

    // Haptic feedback
    hapticLight();

    const result = submitAnswer(action);

    // Feedback háptico según resultado
    if (result) {
      if (result.correct) {
        hapticSuccess();
      } else {
        hapticError();
      }
      if (settings.autoNext) {
        setTimeout(nextQuestion, 1000);
      }
    }
  };

  const handleKeyboardAction = (action) => {
    if (action === 'NEXT') {
      if (isAnswered) {
        hapticLight();
        nextQuestion();
      }
      return;
    }
    if (action === 'HINT') {
      hapticLight();
      setHintVisible(!hintVisible);
      return;
    }
    if (KEY_MAP[action]) {
      handleAnswer(action);
    }
  };

  return (
    <div className="quiz-card animate-fade" role="main" aria-label={`Práctica ${category}`}>
      {/* Header with category and stats */}
      <div className="quiz-header">
        <div className="quiz-category">
          <h2 className="card-title" style={{ margin: 0, fontSize: '1.125rem' }}>
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </h2>
          <p className="quiz-description">{description}</p>
        </div>
        <div className="quiz-stats" aria-label="Estadísticas">
          <div className="stat-pill correct">
            <span className="stat-value">{stats.correct}</span>
            <span className="stat-label">Aciertos</span>
          </div>
          <div className="stat-pill incorrect">
            <span className="stat-value">{stats.incorrect}</span>
            <span className="stat-label">Fallos</span>
          </div>
          <div className="stat-pill streak">
            <span className="stat-value">{stats.streak}</span>
            <span className="stat-label">Racha</span>
          </div>
          <div className="stat-pill best">
            <span className="stat-value">{stats.bestStreak}</span>
            <span className="stat-label">Mejor</span>
          </div>
        </div>
      </div>

      {/* Cards Display */}
      <div className="cards-display">
        <div className="dealer-card">
          <span className="card-label">Dealer</span>
          <div className="card-large dealer" aria-label={`Carta del dealer: ${dealerUpcard}`}>
            <span className="card-rank">{cardToEmoji({ rank: dealerUpcard })}</span>
            <span className="card-suit" aria-hidden="true">♠</span>
          </div>
        </div>

        <div className="player-cards">
          <span className="card-label">Tu mano</span>
          <div className="cards-row" role="group" aria-label="Tus cartas">
            {playerCards.map((card, i) => (
              <div key={i} className="card-large player" aria-label={cardToEmoji(card)}>
                <span className="card-rank">{cardToEmoji(card)}</span>
                <span className="card-suit" aria-hidden="true">♥</span>
              </div>
            ))}
          </div>
          <div className="hand-total" aria-live="polite">
            {correctAction.type === 'hard' && `Hard ${correctAction.detail.split(' ')[1]}`}
            {correctAction.type === 'soft' && `Soft ${correctAction.detail.split(' ')[1]}`}
            {correctAction.type === 'split' && correctAction.detail}
            {correctAction.type === 'surrender' && correctAction.detail}
          </div>
        </div>
      </div>

      {/* Hint Button */}
      <button
        className={`hint-btn ${hintVisible ? 'active' : ''}`}
        onClick={() => {
          hapticLight();
          setHintVisible(!hintVisible);
        }}
        disabled={isAnswered}
        aria-expanded={hintVisible}
        aria-controls="hint-box"
      >
        {hintVisible ? '🙈 Ocultar pista' : '💡 Mostrar pista (Shift+H)'}
      </button>

      {/* Hint Display */}
      {hintVisible && !isAnswered && (
        <div id="hint-box" className="hint-box" role="region" aria-label="Pista">
          <strong>Jugada correcta:</strong> {actionToText(correctAction.action)}
          <span className="action-symbol">{actionToSymbol(correctAction.action)}</span>
          <p className="hint-explanation">{getExplanation(correctAction, currentQuiz)}</p>
          <p className="hint-shortcuts">
            Atajos: <kbd>H</kbd> Pedir <kbd>S</kbd> Plantarse <kbd>D</kbd> Doblar <kbd>P</kbd> Dividir <kbd>R</kbd> Rendirse
          </p>
        </div>
      )}

      {/* Result Display */}
      {isAnswered && (
        <div className={`result-box ${isCorrect ? 'correct' : 'incorrect'}`} role="alert" aria-live="assertive">
          <div className="result-icon" aria-hidden="true">
            {isCorrect ? '✅' : '❌'}
          </div>
          <div className="result-text">
            <strong>{isCorrect ? '¡Correcto!' : 'Incorrecto'}</strong>
            <p>
              Tu respuesta: <span className="action-badge">{actionToText(lastAnswer.action)}</span>
              {lastAnswer.action !== lastAnswer.correctAction && (
                <>
                  {' '}→ Correcta: <span className="action-badge correct">{actionToText(lastAnswer.correctAction)}</span>
                </>
              )}
            </p>
            <p className="next-hint"><kbd>Enter</kbd> o <kbd>Espacio</kbd> → Siguiente</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="actions-grid" role="group" aria-label="Acciones de juego">
        {ACTION_BUTTONS.map(btn => (
          <button
            key={btn.key}
            className={`action-btn ${btn.color} ${isAnswered ? 'disabled' : ''} ${lastAnswer?.action === btn.key ? 'selected' : ''}`}
            onClick={() => handleAnswer(btn.key)}
            disabled={isAnswered}
            aria-label={`${btn.label} (${btn.short})`}
            aria-pressed={lastAnswer?.action === btn.key}
            tabIndex={isAnswered ? -1 : 0}
          >
            <span className="btn-short">{btn.short}</span>
            <span className="btn-label">{btn.label}</span>
          </button>
        ))}
      </div>

      {/* Next Button */}
      {isAnswered && (
        <button
          className="btn btn-primary btn-lg w-full mt-2"
          onClick={() => {
            hapticLight();
            nextQuestion();
          }}
          autoFocus
        >
          Siguiente →
        </button>
      )}

      {/* Accuracy Progress */}
      <div className="accuracy-bar" role="progressbar" aria-valuenow={stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0} aria-valuemin={0} aria-valuemax={100} aria-label="Precisión">
        <div className="accuracy-info">
          <span>Precisión: {stats.total > 0 ? ((stats.correct / stats.total) * 100).toFixed(1) : 0}%</span>
          <span>{stats.correct}/{stats.total}</span>
        </div>
        <div className="accuracy-track">
          <div
            className="accuracy-fill"
            style={{ width: stats.total > 0 ? `${(stats.correct / stats.total) * 100}%` : '0%' }}
          ></div>
        </div>
      </div>

      {/* Keyboard shortcuts legend (mobile) */}
      <details className="shortcuts-legend" aria-label="Atajos de teclado">
        <summary>⌨️ Atajos de teclado</summary>
        <ul>
          <li><kbd>H</kbd> Pedir (Hit)</li>
          <li><kbd>S</kbd> Plantarse (Stand)</li>
          <li><kbd>D</kbd> Doblar (Double)</li>
          <li><kbd>P</kbd> Dividir (Split)</li>
          <li><kbd>R</kbd> Rendirse (Surrender)</li>
          <li><kbd>Enter</kbd> / <kbd>Espacio</kbd> Siguiente pregunta</li>
          <li><kbd>Shift+H</kbd> Mostrar/ocultar pista</li>
        </ul>
      </details>
    </div>
  );
}

function getExplanation(action, quiz) {
  const { type, detail } = action;
  const { dealerUpcard } = quiz;

  const explanations = {
    hard: {
      H: `Con ${detail} vs ${dealerUpcard}, el dealer tiene probabilidad de hacer mano fuerte. Pedir es la mejor opción matemática.`,
      S: `Con ${detail} vs ${dealerUpcard}, el dealer tiene alta probabilidad de pasarse (bust). Plantarse protege tu mano.`,
      D: `Con ${detail} vs ${dealerUpcard}, tienes ventaja. Doblar maximiza ganancias en situaciones favorables.`,
      Dh: `Con ${detail} vs ${dealerUpcard}, doblar es óptimo. Si no se permite, pedir es la alternativa.`,
      Ds: `Con ${detail} vs ${dealerUpcard}, doblar es óptimo. Si no se permite, plantarse es la alternativa.`,
    },
    soft: {
      H: `Soft ${detail.split(' ')[1]} vs ${dealerUpcard}: El As te da flexibilidad. Pedir no te hace pasarte.`,
      S: `Soft ${detail.split(' ')[1]} vs ${dealerUpcard}: Tu mano es lo bastante fuerte. Plantarse evita arriesgar.`,
      D: `Soft ${detail.split(' ')[1]} vs ${dealerUpcard}: Situación muy favorable. Doblar aprovecha la ventaja.`,
      Dh: `Soft ${detail.split(' ')[1]} vs ${dealerUpcard}: Doblar óptimo. Si no se permite, pedir.`,
      Ds: `Soft ${detail.split(' ')[1]} vs ${dealerUpcard}: Doblar óptimo. Si no se permite, plantarse.`,
    },
    split: {
      P: `${detail} vs ${dealerUpcard}: Dividir crea dos manos con mejor expectativa que jugarlas juntas.`,
      H: `${detail} vs ${dealerUpcard}: No dividir. Jugar como hard total es mejor.`,
      S: `${detail} vs ${dealerUpcard}: Nunca dividir 10s. 20 es una mano muy fuerte.`,
      D: `${detail} vs ${dealerUpcard}: Tratar como hard 10. Doblar es la jugada óptima.`,
    },
    surrender: {
      R: `${detail} vs ${dealerUpcard}: La expectativa es tan negativa que rendirse (perder solo la mitad) es matemáticamente mejor.`,
      Rh: `${detail} vs ${dealerUpcard}: Rendirse si está permitido, si no pedir.`,
      Rs: `${detail} vs ${dealerUpcard}: Rendirse si está permitido, si no plantarse.`,
    },
  };

  return explanations[type]?.[action.action] || 'Jugada óptima según la estrategia básica.';
}