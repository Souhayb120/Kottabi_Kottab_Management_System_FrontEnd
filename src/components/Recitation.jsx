/** A surah and its verses, set as in a mushaf. */
export default function Recitation({ progression: p }) {
  return (
    <span className="recitation">
      <bdi>{p.sourat}</bdi> <span className="verses">{p.versetDebut}–{p.versetFin}</span>
    </span>
  );
}
