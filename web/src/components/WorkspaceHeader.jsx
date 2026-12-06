import { Button } from './Button.jsx';

export function WorkspaceHeader({ page, user, data, language, setLanguage, theme, setTheme, isCompany, mode, setMode, setPage, logout }) {
  return (
    <header className="workspaceTop">
      <div>
        <span className="eyebrow">EQUIPLINK / {user.role.replace('_', ' ').toUpperCase()}</span>
        <h1>{page}</h1>
      </div>
      <div className="topControls">
        <Button className="squareButton notificationButton" onClick={() => setPage('Notifications')} aria-label={language === 'ar' ? 'الإشعارات' : 'Notifications'}>
          ♧<i>{data.notifications?.filter(item => !item.read).length || ''}</i>
        </Button>
        <Button className="quiet languageButton" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}>
          {language === 'en' ? 'العربية' : 'English'}
        </Button>
        <Button className="squareButton" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={language === 'ar' ? 'تغيير المظهر' : 'Change theme'}>
          {theme === 'dark' ? '☼' : '☾'}
        </Button>
        {isCompany && user.company?.type === 'both' && (
          <Button className="secondaryButton modeSwitch" onClick={() => { setMode(mode === 'renting' ? 'lending' : 'renting'); setPage('Home'); }}>
            {mode === 'renting' ? 'Switch to lending mode' : 'Switch to renting mode'}
          </Button>
        )}
        <span className="signedInUser">{user.name}</span>
        <Button className="quiet" onClick={logout}>Sign out</Button>
      </div>
    </header>
  );
}
