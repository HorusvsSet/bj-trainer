import { useGame } from '../context/GameContext';
import './QuizCard.css';

const ACTION_BUTTONS = [
  { key: 'H', label: 'Pedir', short: 'H', color: 'primary' },
  { key: 'S', label: 'Plantarse', short: 'S', color: 'secondary' },
  { key: 'D', label: 'Doblar', short: 'D', color: 'success' },
  { key: 'P', label: 'Dividir', short: 'P', color: 'warning' },
  { key: 'R', label: 'Rendirse', short: 'R', color: 'danger' },
];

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

  const stats = getCategoryStats(category);

  // Start quiz on mount or category change
  if (!currentQuiz || currentQuiz.category !== category) {
    startQuiz(category);
    return null; // Will re-render with quiz
  }

  const { playerCards, dealerUpcard, correctAction, description } = currentQuiz;
  const isAnswered = !!lastAnswer;
  const isCorrect = lastAnswer?.correct;

  const handleAnswer = (action) => {
    if (isAnswered) return;
    const result = submitAnswer(action);
    if (settings.autoNext && result) {
      setTimeout(nextQuestion, 1000);
    }
  };

  const getActionColor = (action) => {
    const colors = {
      H: 'primary', S: 'secondary', D: 'success', P: 'warning', R: 'danger',
      Dh: 'primary', Ds: 'secondary', Rh: 'danger', Rs: 'danger',
    };
    return colors[action] || 'secondary';
  };

  return (
    <div className="quiz-card animate-fade">
      {/* Header with category and stats */}
      <div className="quiz-header">
        <div className="quiz-category">
          <h2 className="card-title" style={{ margin: 0, fontSize: '1.125rem' }}>
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </h2>
          <p className="quiz-description">{description}</p>
        </div>
        <div className="quiz-stats">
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
          <div className="card-large dealer">
            <span className="card-rank">{cardToEmoji({ rank: dealerUpcard })}</span>
            <span className="card-suit">♠</span>
          </div>
        </div>

        <div className="player-cards">
          <span className="card-label">Tu mano</span>
          <div className="cards-row">
            {playerCards.map((card, i) => (
              <div key={i} className="card-large player">
                <span className="card-rank">{cardToEmoji(card)}</span>
                <span className="card-suit">♥</span>
              </div>
            ))}
          </div>
          <div className="hand-total">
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
        onClick={() => setHintVisible(!hintVisible)}
        disabled={isAnswered}
      >
        {hintVisible ? '🙈 Ocultar pista' : '💡 Mostrar pista'}
      </button>

      {/* Hint Display */}
      {hintVisible && !isAnswered && (
        <div className="hint-box">
          <strong>Jugada correcta:</strong> {actionToText(correctAction.action)}
          <span className="action-symbol">{actionToSymbol(correctAction.action)}</span>
          <p className="hint-explanation">{getExplanation(correctAction, currentQuiz)}</p>
        </div>
      )}

      {/* Result Display */}
      {isAnswered && (
        <div className={`result-box ${isCorrect ? 'correct' : 'incorrect'}`}>
          <div className="result-icon">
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
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="actions-grid">
        {ACTION_BUTTONS.map(btn => (
          <button
            key={btn.key}
            className={`action-btn ${btn.color} ${isAnswered ? 'disabled' : ''} ${lastAnswer?.action === btn.key ? 'selected' : ''}`}
            onClick={() => handleAnswer(btn.key)}
            disabled={isAnswered}
            aria-label={btn.label}
          >
            <span className="btn-short">{btn.short}</span>
            <span className="btn-label">{btn.label}</span>
          </button>
        ))}
      </div>

      {/* Next Button */}
      {isAnswered && (
        <button className="btn btn-primary btn-lg w-full mt-2" onClick={nextQuestion}>
          Siguiente →
        </button>
      )}

      {/* Accuracy Progress */}
      <div className="accuracy-bar">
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