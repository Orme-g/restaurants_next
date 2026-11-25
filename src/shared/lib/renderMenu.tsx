import type { ReactNode } from "react";
import { MenuItem } from "../ui/menu-item/MenuItem";
interface menuItem {
    text: string;
    href: string;
    badge?: number;
    inner?: menuItem[];
}
export const renderMenu = (menu: menuItem[], onClick?: () => void): ReactNode => {
    return menu.map((item, index) => {
        return (
            <MenuItem key={index} text={item.text} href={item.href} badge={item.badge} onClick={onClick}>
                { item.inner && renderMenu(item.inner, onClick) }
            </MenuItem>
        )
    })
};
