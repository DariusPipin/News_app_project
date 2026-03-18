import { memo } from 'react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onPressSaved?: () => void;
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    height: 48,
    paddingLeft: 24,
    paddingRight: 24,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1400,
    margin: '0 auto',
    backgroundColor: 'rgb(222, 222, 222)',
  },
  text: { fontSize: 25, fontWeight: 'bold' },
  savedButton: { padding: 4, cursor: 'pointer', textDecoration: 'none', color: 'inherit' },
  savedIcon: { width: 28, height: 28, display: 'block' },
};

export const Header = memo(function Header({ onPressSaved }: HeaderProps) {
  return (
    <header style={styles.header}>
      <span style={styles.text}>Latest news</span>
      {onPressSaved != null ? (
        <Link to="/saved" style={styles.savedButton} aria-label="Saved articles">
          <img src="/assets/Folder.png" alt="" style={styles.savedIcon} />
        </Link>
      ) : null}
    </header>
  );
});
