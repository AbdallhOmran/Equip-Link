
import { Button } from './Button.jsx';export function Empty({ title, body, action, onClick }) {
  return (
    <div className="emptyState">
      <span>◌</span>
      <h3>{title}</h3>
      <p>{body}</p>
      <Button className="secondaryButton" onClick={onClick}>
        {action}
      </Button>
    </div>
  );
}
