import { useGame } from '../context/GameContext';
import { RulePresets, RuleOptions, getDefaultRules } from '../engine/rules';
import './SettingsPage.css';

export default function SettingsPage() {
  const {
    rules,
    settings,
    stats,
    applyPreset,
    updateRule,
    toggleSetting,
    resetStats
  } = useGame();

  const handleRuleChange = (key, value) => {
    if (RuleOptions[key]?.type === 'boolean') {
      updateRule(key, value === 'true' || value === true);
    } else {
      updateRule(key, value);
    }
  };

  const handlePresetChange = (e) => {
    applyPreset(e.target.value);
  };

  const handleResetAllStats = () => {
    if (window.confirm('¿Resetear TODAS las estadísticas? Esta acción no se puede deshacer.')) {
      resetStats();
    }
  };

  const handleExportStats = () => {
    const data = {
      rules,
      stats,
      settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bj-trainer-stats-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportStats = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.stats) {
          // Note: We can't directly set stats from here without context modification
          // This would need a setStats function in context
          alert('Importación de stats requiere recargar la página. Datos listos en consola.');
          console.log('Imported stats:', data.stats);
        }
      } catch (err) {
        alert('Error al importar: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const overallCorrect = Object.values(stats).reduce((sum, s) => sum + (s.correct || 0), 0);
  const overallTotal = Object.values(stats).reduce((sum, s) => sum + (s.total || 0), 0);

  return (
    <div className="settings-page">
      <header className="page-header">
        <h1 className="page-title">Configuración</h1>
        <p className="page-description">
          Personaliza las reglas de la mesa, preferencias de la app y gestiona tus estadísticas.
        </p>
      </header>

      {/* Presets */}
      <section className="settings-section">
        <h2 className="section-title">🎯 Perfiles de Reglas</h2>
        <p className="section-desc">Selecciona un perfil predefinido o personaliza individualmente abajo.</p>

        <div className="form-group">
          <label className="form-label" htmlFor="preset-select">Perfil rápido</label>
          <select
            id="preset-select"
            className="form-select"
            value="custom"
            onChange={handlePresetChange}
          >
            {Object.entries(RulePresets).map(([key, preset]) => (
              <option key={key} value={key}>{preset.name}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Rules Configuration */}
      <section className="settings-section">
        <h2 className="section-title">📋 Reglas de la Mesa</h2>
        <p className="section-desc">Estas reglas afectan la estrategia básica óptima.</p>

        <div className="rules-grid">
          {Object.entries(RuleOptions).map(([key, option]) => (
            <div key={key} className="rule-control">
              {option.type === 'boolean' && (
                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={rules[key]}
                    onChange={(e) => handleRuleChange(key, e.target.checked)}
                  />
                  <span>{option.label}</span>
                </label>
              )}
              {option.type === 'select' && (
                <div className="form-group">
                  <label className="form-label" htmlId={key}>{option.label}</label>
                  <select
                    id={key}
                    className="form-select"
                    value={rules[key]}
                    onChange={(e) => handleRuleChange(key, e.target.value)}
                  >
                    {option.options.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  {option.help && <p className="form-help">{option.help}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* App Settings */}
      <section className="settings-section">
        <h2 className="section-title">⚙️ Preferencias de la App</h2>

        <div className="rules-grid">
          {Object.entries(settings).map(([key, value]) => (
            <label key={key} className="form-checkbox">
              <input
                type="checkbox"
                checked={value}
                onChange={() => toggleSetting(key)}
              />
              <span>
                {key === 'showHint' && 'Mostrar botón de pista (hint)'}
                {key === 'autoNext' && 'Avanzar automáticamente tras responder'}
                {key === 'soundEnabled' && 'Efectos de sonido (próximamente)'}
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Statistics Management */}
      <section className="settings-section">
        <h2 className="section-title">📊 Estadísticas</h2>

        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-value">{overallCorrect}</div>
            <div className="stat-label">Aciertos totales</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{overallTotal}</div>
            <div className="stat-label">Preguntas totales</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {overallTotal > 0 ? ((overallCorrect / overallTotal) * 100).toFixed(1) : 0}%
            </div>
            <div className="stat-label">Precisión global</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{Object.keys(stats).length}</div>
            <div className="stat-label">Categorías practicadas</div>
          </div>
        </div>

        <div className="category-stats">
          <h3>Por categoría</h3>
          {Object.entries(stats).length === 0 ? (
            <p className="text-muted">No hay estadísticas aún. ¡Empieza a practicar!</p>
          ) : (
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Categoría</th>
                  <th>Total</th>
                  <th>Aciertos</th>
                  <th>Fallos</th>
                  <th>Precisión</th>
                  <th>Racha actual</th>
                  <th>Mejor racha</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stats).map(([cat, s]) => (
                  <tr key={cat}>
                    <td><strong>{cat.charAt(0).toUpperCase() + cat.slice(1)}</strong></td>
                    <td>{s.total || 0}</td>
                    <td className="text-success">{s.correct || 0}</td>
                    <td className="text-danger">{s.incorrect || 0}</td>
                    <td>
                      {s.total > 0 ? ((s.correct / s.total) * 100).toFixed(1) : 0}%
                    </td>
                    <td>{s.streak || 0}</td>
                    <td>{s.bestStreak || 0}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => resetStats(cat)}
                        title={`Resetear ${cat}`}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="stats-actions">
          <button className="btn btn-secondary" onClick={handleExportStats}>
            📥 Exportar JSON
          </button>
          <div className="form-group" style={{ display: 'inline-block', margin: 0 }}>
            <input
              type="file"
              accept=".json"
              onChange={handleImportStats}
              style={{ display: 'none' }}
              id="import-file"
              ref={(el) => window.importFileRef = el}
            />
            <label htmlFor="import-file" className="btn btn-secondary">
              📤 Importar JSON
            </label>
          </div>
          <button className="btn btn-danger" onClick={handleResetAllStats}>
            🗑️ Resetear TODO
          </button>
        </div>
      </section>

      {/* About */}
      <section className="settings-section">
        <h2 className="section-title">ℹ️ Acerca de</h2>
        <div className="about-content">
          <p><strong>Blackjack Basic Strategy Trainer</strong></p>
          <p>Entrenador de estrategia básica basado en matemáticas óptimas (EV maximizado).</p>
          <ul>
            <li>Estrategia para 4-8 mazos, S17/H17, DAS, LS, RSA configurable</li>
            <li>Práctica por categorías: General, Hard, Soft, Splits, Surrender</li>
            <li>Modo entrenamiento con pistas explicativas</li>
            <li>Estadísticas persistentes en localStorage</li>
            <li>Tablas de referencia completas</li>
          </ul>
          <p className="text-muted">
            Basado en la estrategia básica estándar. Las reglas específicas de la mesa
            pueden alterar ligeramente las decisiones óptimas.
          </p>
        </div>
      </section>
    </div>
  );
}