
import { Button } from './Button.jsx';export function QuickCard({ icon = '↗', title, body, action, onClick }) {
  return (
    <article className="quickCard">
      <span className="trustIcon violet">{icon}</span>
      <h3>{title}</h3>
      <p>{body}</p>
      <Button className="textAction" onClick={onClick}>
        {action} ↗
      </Button>
    </article>
  );
}
