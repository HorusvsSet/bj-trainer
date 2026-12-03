import QuizCard from '../components/QuizCard';
import { useGame } from '../context/GameContext';

const CATEGORY_INFO = {
  general: {
    title: 'Práctica General',
    description: 'Mezcla de todas las situaciones: hard totals, soft totals y splits. Ideal para simular una sesión real.',
  },
  hard: {
    title: 'Hard Totals',
    description: 'Manos sin As (o As como 1). Totales duros del 5 al 16. La base de la estrategia básica.',
  },
  soft: {
    title: 'Soft Totals',
    description: 'Manos con As contado como 11 (A,2 hasta A,9). Flexibilidad única: no te pasas al pedir.',
  },
  splits: {
    title: 'Splits (Dividir)',
    description: 'Pares iguales (A,A hasta 10,10). Decidir cuándo dividir es crucial para maximizar EV.',
  },
  surrender: {
    title: 'Surrender (Rendición)',
    description: 'Situaciones donde rendirse (perder 50%) es matemáticamente mejor que jugar la mano. Solo rendición tardía.',
  },
};

export default function CategoryPage({ category }) {
  const { resetStats } = useGame();
  const info = CATEGORY_INFO[category] || CATEGORY_INFO.general;

  const handleResetStats = () => {
    if (window.confirm(`¿Resetear estadísticas de ${info.title}?`)) {
      resetStats(category);
    }
  };

  return (
    <div className="category-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">{info.title}</h1>
          <p className="page-description">{info.description}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleResetStats}>
          🔄 Resetear stats
        </button>
      </header>

      <QuizCard category={category} />
    </div>
  );
}