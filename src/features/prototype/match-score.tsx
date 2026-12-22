/** `quiet` keeps the score readable without letting it lead the project comparison. */
export function MatchScore({ score, quiet = false }: { score: number; quiet?: boolean }) {
  const band = score >= 80 ? "green" : score >= 60 ? "yellow" : score >= 40 ? "orange" : "red";
  return (
    <span className="match-score" data-score-band={quiet ? "quiet" : band}>
      Match Score: {score}%
    </span>
  );
}
