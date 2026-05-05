import { CSSProperties } from 'react';
interface IconHamburgerProps {
	color?: string;
	style?: CSSProperties;
}
const IconHamburger = ({ color = '#000000', style }: IconHamburgerProps) => {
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
		<path d="M6 12H18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
		<path d="M6 15.5H18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
		<path d="M6 8.5H18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
		</svg>
	);
};

export default IconHamburger;
