import { useGame } from '../context/GameContext';
import { getBestAction, Action } from '../engine/basicStrategy';
import './ReferencePage.css';

const DEALER_UPCARDS = ['2','3','4','5','6','7','8','9','10','A'];
const DEALER_LABELS = ['2','3','4','5','6','7','8','9','10','A'];

const HARD_TOTALS = [17,16,15,14,13,12,11,10,9,8,7,6,5];
const SOFT_TOTALS = [20,19,18,17,16,15,14,13]; // A,9 through A,2
const SPLIT_PAIRS = ['A','9','8','7','6','5','4','3','2'];

const ACTION_LABELS = {
  [Action.HIT]: 'Pedir',
  [Action.STAND]: 'Plantarse',
  [Action.DOUBLE]: 'Doblar',
  [Action.DOUBLE_HIT]: 'Doblar/Pedir',
  [Action.DOUBLE_STAND]: 'Doblar/Plantarse',
  [Action.SPLIT]: 'Dividir',
  [Action.SURRENDER]: 'Rendirse',
  [Action.SURRENDER_HIT]: 'Rendirse/Pedir',
  [Action.SURRENDER_STAND]: 'Rendirse/Plantarse',
};

const ACTION_SHORT = {
  [Action.HIT]: 'H',
  [Action.STAND]: 'S',
  [Action.DOUBLE]: 'D',
  [Action.DOUBLE_HIT]: 'Dh',
  [Action.DOUBLE_STAND]: 'Ds',
  [Action.SPLIT]: 'P',
  [Action.SURRENDER]: 'R',
  [Action.SURRENDER_HIT]: 'Rh',
  [Action.SURRENDER_STAND]: 'Rs',
};

const ACTION_COLOR = {
  [Action.HIT]: 'var(--accent-primary)',
  [Action.STAND]: 'var(--text-secondary)',
  [Action.DOUBLE]: 'var(--success)',
  [Action.DOUBLE_HIT]: 'var(--accent-primary)',
  [Action.DOUBLE_STAND]: 'var(--text-secondary)',
  [Action.SPLIT]: 'var(--warning)',
  [Action.SURRENDER]: 'var(--danger)',
  [Action.SURRENDER_HIT]: 'var(--danger)',
  [Action.SURRENDER_STAND]: 'var(--danger)',
};

export default function ReferencePage() {
  const { rules } = useGame();

  const getAction = (playerCards, dealerUpcard) => {
    const result = getBestAction(playerCards, dealerUpcard, rules);
    return result.action;
  };

  const renderTable = (title, rows, getPlayerCards) => (
    <div className="table-section">
      <h3 className="table-title">{title}</h3>
      <div className="table-wrapper">
        <table className="strategy-table">
          <thead>
            <tr>
              <th className="sticky-col">Mano \\ Dealer</th>
              {DEALER_LABELS.map((label, i) => (
                <th key={i} className={i === 9 ? 'dealer-ace' : ''}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((rowKey, rowIdx) => (
              <tr key={rowKey}>
                <td className="sticky-col row-label">
                  {typeof getPlayerCards === 'function'
                    ? getPlayerCards(rowKey)
                    : rowKey}
                </td>
                {DEALER_UPCARDS.map((upcard, colIdx) => {
                  const playerCards = getPlayerCards(rowKey);
                  const action = getAction(playerCards, upcard);
                  const isSpecial = action.includes('h') || action.includes('s');

                  return (
                    <td key={colIdx} className={`action-cell ${isSpecial ? 'conditional' : ''}`}>
                      <span
                        className="action-badge"
                        style={{ backgroundColor: ACTION_COLOR[action] || 'var(--bg-tertiary)' }}
                        title={`${ACTION_LABELS[action] || action} (${ACTION_SHORT[action] || action})`}
                      >
                        {ACTION_SHORT[action] || action}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const getHardCards = (total) => {
    if (total >= 17) return [{ rank: '10' }, { rank: String(total - 10) }];
    if (total === 11) return [{ rank: '6' }, { rank: '5' }];
    if (total === 10) return [{ rank: '5' }, { rank: '5' }];
    if (total === 9) return [{ rank: '5' }, { rank: '4' }];
    if (total === 8) return [{ rank: '4' }, { rank: '4' }];
    return [{ rank: '2' }, { rank: String(total - 2) }];
  };

  const getSoftCards = (total) => {
    const second = total - 11;
    return [{ rank: 'A' }, { rank: String(second) }];
  };

  const getSplitCards = (pair) => {
    return [{ rank: pair }, { rank: pair }];
  };

  return (
    <div className="reference-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Tablas de Referencia</h1>
          <p className="page-description">
            Estrategia básica completa para las reglas actuales.
            <strong>H</strong>=Pedir, <strong>S</strong>=Plantarse, <strong>D</strong>=Doblar,
            <strong>P</strong>=Dividir, <strong>R</strong>=Rendirse.
            <strong>Dh/Ds/Rh/Rs</strong>=Condicional (primero si permitido, segundo si no).
          </p>
        </div>
      </header>

      <div className="tables-grid">
        {renderTable(
          'Hard Totals (Sin As o As=1)',
          HARD_TOTALS,
          (total) => `Hard ${total}`
        )}

        {renderTable(
          'Soft Totals (As=11)',
          SOFT_TOTALS,
          (total) => `A,${total - 11} (Soft ${total})`
        )}

        {renderTable(
          'Splits (Pares)',
          SPLIT_PAIRS,
          (pair) => `${pair},${pair}`
        )}
      </div>

      {/* Legend */}
      <div className="legend-section">
        <h3 className="table-title">Leyenda</h3>
        <div className="legend-grid">
          {Object.entries(ACTION_SHORT).map(([action, short]) => (
            <div key={action} className="legend-item">
              <span
                className="legend-badge"
                style={{ backgroundColor: ACTION_COLOR[action] || 'var(--bg-tertiary)' }}
              >
                {short}
              </span>
              <span>{ACTION_LABELS[action] || action}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Rules Summary */}
      <div className="rules-summary">
        <h3 className="table-title">Reglas Aplicadas</h3>
        <div className="rules-grid">
          <div className="rule-item"><strong>Mazos:</strong> {rules.decks}</div>
          <div className="rule-item"><strong>Dealer:</strong> {rules.s17 ? 'S17' : 'H17'}</div>
          <div className="rule-item"><strong>DAS:</strong> {rules.dasAllowed ? 'Sí' : 'No'}</div>
          <div className="rule-item"><strong>Surrender:</strong> {rules.surrenderAllowed ? 'Tardía' : 'No'}</div>
          <div className="rule-item"><strong>RSA:</strong> {rules.rsaAllowed ? 'Sí' : 'No'}</div>
          <div className="rule-item"><strong>BJ Paga:</strong> {rules.blackjackPays}</div>
        </div>
      </div>
    </div>
  );
}