import type { DepartureRecommendation } from '../../domain/types';
interface RecommendationPanelProps {
  recommendations: readonly DepartureRecommendation[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}
export function RecommendationPanel({ recommendations, selectedIndex, onSelect }: RecommendationPanelProps) {
  if (recommendations.length === 0) return null;
  const selected = recommendations[selectedIndex] ?? recommendations[0];
  const hour = new Date(selected.departureHour).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return (
    <aside className="recommendation" aria-live="polite">
      <p className="eyebrow">Recommandation principale</p>
      <h2>{selected.direction === 'forward' ? 'Sens aller puis retour normal' : 'Sens inverse'}</h2>
      <p className="departure">Départ conseillé : <strong>{hour}</strong></p>
      <p>
        Score début / retour : {selected.outwardHeadwindScore.toFixed(1)} / {selected.returnTailwindScore.toFixed(1)}
      </p>
      {selected.confidence === 'low' && (
        <p className="warning">Aucun horaire ne fournit clairement un avantage vent de face puis vent favorable.</p>
      )}
      {recommendations.length > 1 && (
        <label>
          Autre horaire
          <select value={selectedIndex} onChange={(event) => onSelect(Number(event.target.value))}>
            {recommendations.map((item, index) => (
              <option key={`${item.direction}-${item.departureHour}`} value={index}>
                {item.direction === 'forward' ? 'Sens normal' : 'Sens inverse'} — {new Date(item.departureHour).toLocaleTimeString('fr-FR', { hour: '2-digit' })}
              </option>
            ))}
          </select>
        </label>
      )}
    </aside>
  );
}
