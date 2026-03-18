import { useNavigate } from 'react-router-dom';

interface SummaryHeaderProps {
  onPressHome?: () => void;
  onPressBack?: () => void;
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    height: 40,
    paddingLeft: 20,
    display: 'flex',
    flexDirection: 'row',
    gap: 30,
    alignItems: 'center',
  },
  separator: {
    borderBottom: '1px solid #737373',
    width: '100%',
    alignSelf: 'center',
  },
  link: { cursor: 'pointer', padding: 4, border: 'none', background: 'transparent' },
  linkImg: { width: 25, height: 25, display: 'block' },
};

export function SummaryHeader({ onPressHome, onPressBack }: SummaryHeaderProps) {
  const navigate = useNavigate();
  const handleBack = () => (onPressBack ? onPressBack() : navigate(-1));
  const handleHome = () => (onPressHome ? onPressHome() : navigate('/'));
  return (
    <>
      <div style={styles.header}>
        <button type="button" style={styles.link} onClick={handleBack} aria-label="Back">
          <img src="/assets/back.png" alt="" style={styles.linkImg} />
        </button>
        <button type="button" style={styles.link} onClick={handleHome} aria-label="Home">
          <img src="/assets/home.png" alt="" style={styles.linkImg} />
        </button>
      </div>
      <div style={styles.separator} />
    </>
  );
}
