import React, { Fragment, ReactElement, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useRecoilValue, useResetRecoilState } from 'recoil';
import { ValueOf } from '@/types';
import { colors } from '@/styles';

import * as Styled from './Navigation.styled';
import { ACCESS_TOKEN, PATH } from '@/constants';
import LogoutIcon from '@/assets/svg/logout-24.svg';
import { $me, $isMaster } from '@/store';

import { ChangePasswordDialog } from '@/components';

interface Menu {
  label: string;
  to: ValueOf<typeof PATH>;
  icon: ReactElement;
  isMasterOnly?: boolean;
}

export interface NavigationItem {
  title: string;
  menus: Menu[];
}

export const NavigationSize = {
  sm: 'sm',
  md: 'md',
} as const;

export type NavigationSizeType = ValueOf<typeof NavigationSize>;

export interface NavigationProps {
  size: NavigationSizeType;
  inActiveColor: ValueOf<typeof colors>;
  items: NavigationItem[];
  showBottomBorder?: boolean;
}

const Navigation = ({ size, inActiveColor, items, showBottomBorder = true }: NavigationProps) => {
  const passwordButton = useRef<HTMLButtonElement>(null);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const resetMe = useResetRecoilState($me);
  const isMaster = useRecoilValue($isMaster);

  const handleOpenPasswordDialog = () => {
    setIsPasswordDialogOpen(true);
  };

  const handleClosePasswordDialog = () => {
    setIsPasswordDialogOpen(false);
    // 모달이 닫히기 전에 aria-hidden 상태인 메뉴로 포커스가 이동하는 것을 방지한다.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) {
        passwordButton.current?.focus();
      }
    });
  };

  const handleLogout = () => {
    localStorage.removeItem(ACCESS_TOKEN);
    resetMe();
    navigate(PATH.LOGIN);
  };

  return (
    <Styled.NavigationContainer showBottomBorder={showBottomBorder}>
      {items.map((item) => (
        <Fragment key={item.title}>
          <Styled.NavigationTitle>{item.title}</Styled.NavigationTitle>
          {item.menus.map((menu, menuIdx) => {
            if (menu.isMasterOnly && !isMaster) {
              return null;
            }

            const isActive = pathname
              .split('/')
              .some((pathNameItem) => `/${pathNameItem}` === menu.to);

            return (
              <Fragment key={menu.label}>
                <Styled.ItemWrapper>
                  <Styled.NavigationItem
                    key={menu.to}
                    size={size}
                    to={menu.to}
                    inActiveColor={inActiveColor}
                    active={isActive}
                  >
                    <Styled.NavigationIcon>{menu.icon}</Styled.NavigationIcon>
                    {menu.label}
                  </Styled.NavigationItem>
                </Styled.ItemWrapper>
                {item.menus.length === menuIdx + 1 && <Styled.NavigationDivider />}
              </Fragment>
            );
          })}
        </Fragment>
      ))}
      <Styled.ItemWrapper>
        <Styled.PasswordButton ref={passwordButton} size={size} onClick={handleOpenPasswordDialog}>
          <Styled.NavigationIcon>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
            </svg>
          </Styled.NavigationIcon>
          비밀번호 변경
        </Styled.PasswordButton>
        {isPasswordDialogOpen && <ChangePasswordDialog onClose={handleClosePasswordDialog} />}
        <Styled.LogoutButton size={size} onClick={handleLogout}>
          <Styled.NavigationIcon>
            <LogoutIcon />
          </Styled.NavigationIcon>
          로그아웃
        </Styled.LogoutButton>
      </Styled.ItemWrapper>
    </Styled.NavigationContainer>
  );
};

export default Navigation;
