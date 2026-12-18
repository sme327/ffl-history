import { programIssue, programRecap } from "@/lib/data";
import { allIssues } from "../program-tabs";

export const metadata = { title: "All Issues · The Program · {insert witty name here} Museum" };

export default function AllIssuesPage() {
  const issues = allIssues();
  const seasons = [...new Set(issues.map((i) => i.season))];
  return (
    <>
      <div className="room-title">
        <div className="eyebrow">Every week, in one place</div>
        <h1>ALL ISSUES</h1>
        <p>A preview before the games, a recap after. Open either.</p>
      </div>
      {seasons.map((season) => (
        <section key={season}>
          <h2>{season}</h2>
          <div className="scroll-x">
            <table className="issues-table">
              <thead>
                <tr><th>Week</th><th>Preview</th><th>Recap</th></tr>
              </thead>
              <tbody>
                {issues.filter((i) => i.season === season).map((i) => {
                  const issue = programIssue(i.slug);
                  const recap = programRecap(i.slug);
                  const previewTitle = issue?.copy?.theme ?? issue?.round_label ?? "";
                  const recapTitle = recap?.copy?.theme ?? "";
                  return (
                    <tr key={i.slug}>
                      <td className="gold">Week {i.week}</td>
                      <td>{i.preview ? <a href={`/program/${i.slug}`}>{previewTitle || "Preview"}</a> : <span className="muted">—</span>}</td>
                      <td>{i.recap ? <a href={`/program/${i.slug}/recap`}>{recapTitle || "Recap"}</a> : <span className="muted">after Monday night</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
