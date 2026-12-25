import { Link } from 'react-router-dom';
import SpeakerButton from '../../components/SpeakerButton';

const paths = {
  brand: 'M12 21Q8 18 2 18V8Q7 8 12 12Q17 8 22 8V18Q16 18 12 21ZM12 21V12M12 9Q6 9 6 3Q12 3 12 9ZM12 8Q12 2 19 2Q18 8 12 8Z',
  back: 'M14 5L7 12L14 19',
  next: 'M10 5L17 12L10 19',
  home: 'M2 11L12 3L22 11M5 9V21H10V14H14V21H19V9',
  star: 'M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18L5.8 21.5L7 14.5L2 9.5L9 8.5Z',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
  hidden: 'M3 3L21 21M9 5Q16 3 22 12L19 16M5 8L2 12Q8 21 16 18',
  audio: 'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
  expand: 'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',
  衍生字: 'M12 3V8M4 13V10Q4 8 6 8H18Q20 8 20 10V13M12 8V13M2 16H6V20H2ZM10 16H14V20H10ZM18 16H22V20H18Z',
  同反義: 'M3 8H21L16 3M21 16H3L8 21',
  片語: 'M4 5H10V12Q10 18 5 19M4 5V12H10M14 5H20V12Q20 18 15 19M14 5V12H20',
  文法: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
};

export function StudyIcon({ name }: { name: keyof typeof paths }) {
  return <svg className="study-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}

export function StudySpeaker({ text }: { text: string }) {
  return <SpeakerButton className="study-audio" text={text}><StudyIcon name="audio" /></SpeakerButton>;
}

export function StudyHeader({ back, choosing = false, backLabel }: { back: string; choosing?: boolean; backLabel?: string }) {
  return <nav className="study-header" aria-label="課本導覽">
    <Link to={back}><StudyIcon name="back" />{backLabel ?? (choosing ? '首頁' : '課本單元')}</Link>
    <span><StudyIcon name="brand" />萬詞譜</span>
    {choosing ? <Link to="/modes/words"><StudyIcon name="文法" />全部單字</Link>
      : <Link to="/"><StudyIcon name="home" />首頁</Link>}
  </nav>;
}

export function StudyPosition({ label, position, total }: { label: string; position: number; total: number }) {
  return <div className="study-position">
    <span>{label}</span>
    <progress aria-label="目前字卡位置" value={position} max={total} />
    <span><b>{position}</b> / {total} 張</span>
  </div>;
}
