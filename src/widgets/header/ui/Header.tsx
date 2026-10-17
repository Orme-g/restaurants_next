'use client';
import Link from 'next/link';

// Hooks
import { useInteractive } from '@/shared/store/interactive.store';

// UI
import { Button } from '@/shared/ui/buttons/button/Button';
import LogoWeats from '@/shared/icons/LogoWeats';
import UserMenu from '@/modules/users/components/user-menu/UserMenu';
import { IconHamburger } from '@/shared/icons/IconHamburger';

import styles from './Header.module.scss';

export const Header = () => {
	const { toggleSideMenu } = useInteractive();
	return (
		<div className={styles['header']}>
			<div className={styles['header__content']}>
				<div className={styles['header__left-side']}>
					<button className={styles['header__hamburger-btn']} onClick={() => toggleSideMenu()}>
						<span style={{ height: '34px', width: '34px' }}>
							<IconHamburger />
						</span>
					</button>
					<Link className={styles['header__logo']} href="/">
						<LogoWeats/>
					</Link>
				</div>
				<div className={styles['header__right-side']}>
					<UserMenu />
					<Button variant='primary'>
						Помощь
					</Button>
				</div>
			</div>
		</div>
	);
};

