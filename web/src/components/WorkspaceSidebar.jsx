import { Button } from './Button.jsx';
import { icon } from '../lib/helpers.js';

export function WorkspaceSidebar({ nav, page, setPage }) {
  return (
    <aside className="rail">
      <a className="brand" href="#home">
        <span className="brandMark">e</span>
        <span>equiplink</span>
      </a>
      <div className="railNav">
        {nav.map(item => (
          <Button key={item} className={page === item ? 'active' : ''} onClick={() => setPage(item)}>
            <span>{icon(item)}</span>
            <small>{item}</small>
          </Button>
        ))}
      </div>
      <Button className="railHelp" onClick={() => setPage('Help')}>
        ? <small>Guide</small>
      </Button>
    </aside>
  );
}
