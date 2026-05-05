'use client';
import { useState } from 'react';
import styles from './Header.module.scss';

// import { Button } from '@mui/material';
import Button from '@/shared/ui/buttons/button/Button';
// import ToggleSideMenuButton from '@/features/toggle-side-menu/ui/ToggleSideMenuButton';
import ToggleUserMenuButton from '@/features/toggle-user-menu/ui/ToggleUserMenuButton';
import LogoWeats from '@/shared/icons/LogoWeats';
import UserMenu from '@/features/user-menu/ui/UserMenu';
import { useAuthStore } from '@/shared/store/auth.store';
import { useInteractive } from '@/shared/store/interactive.store';

import IconHamburger from '@/shared/icons/IconHamburger';

const Header = () => {
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const userData = useAuthStore((state) => state.userData);
	const handleProfile = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};
	const handleClose = () => {
		setAnchorEl(null);
	};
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
					<a className={styles['header__logo']} href="#">
						<LogoWeats/>
					</a>
				</div>
				<div className={styles['header__right-side']}>
					<ToggleUserMenuButton handleProfile={handleProfile} />
					{userData && (
						<UserMenu anchorEl={anchorEl} handleClose={handleClose} userData={userData} />
					)}
					<Button variant='primary'>
						Помощь
					</Button>
				</div>
			</div>
		</div>
	);
};

export default Header;
