import { CSSProperties } from 'react';
interface IconArrowRightProps {
  color?: string;
  style?: CSSProperties;
}
const IconArrowRight = ({ color = '#000000', style }: IconArrowRightProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" 
      style={{
        color: color,
        display: 'block',
        ...style,
      }}
      width="100%"
      height="100%"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
    <path d="M7.412,24,6,22.588l9.881-9.881a1,1,0,0,0,0-1.414L6.017,1.431,7.431.017l9.862,9.862a3,3,0,0,1,0,4.242Z"/>
    </svg>
  );
};

export default IconArrowRight;