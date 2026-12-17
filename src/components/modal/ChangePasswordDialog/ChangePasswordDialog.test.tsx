import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { theme } from '@/styles';
import { changeMyPassword } from '@/api/adminMember';
import ChangePasswordDialog from './ChangePasswordDialog.component';

jest.mock('@/api/adminMember');
jest.mock('@/hooks/useToast', () => () => ({ handleAddToast: jest.fn() }));
jest.mock('@/assets/svg/popup-close-44.svg', () => () => null);
jest.mock('@/components', () => ({
  Input: jest.requireActual('@/components/common/Input/Input.component').default,
  Button: jest.requireActual('@/components/common/Button/Button.component').default,
  Portal: jest.requireActual('@/components/common/Portal/Portal.component').default,
  ModalWrapper: jest.requireActual('@/components/common/ModalWrapper/ModalWrapper.component')
    .default,
}));

it('확인값 불일치와 서버 오류에서는 창을 유지하고 변경 성공 시 닫는다', async () => {
  const close = jest.fn();
  const change = changeMyPassword as jest.Mock;
  let rejectRequest: () => void;
  change
    .mockReturnValueOnce(
      new Promise((_, reject) => {
        rejectRequest = reject;
      }),
    )
    .mockRejectedValueOnce({ isAxiosError: true, response: { status: 400 } })
    .mockResolvedValueOnce({ code: 'SUCCESS' });
  render(
    <ThemeProvider theme={theme}>
      <ChangePasswordDialog onClose={close} />
    </ThemeProvider>,
  );
  expect(screen.getByLabelText('현재 비밀번호')).toHaveFocus();
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const submit = () => fireEvent.click(screen.getByRole('button', { name: '변경' }));
  fill('현재 비밀번호', 'old-password');
  fill('새 비밀번호', 'new-password');
  fill('새 비밀번호 확인', 'wrong');
  submit();
  await screen.findByText('새 비밀번호가 일치하지 않습니다.');
  expect(change).not.toHaveBeenCalled();
  fill('새 비밀번호 확인', 'new-password');
  submit();
  await waitFor(() => expect(change).toHaveBeenCalledTimes(1));
  screen
    .getAllByLabelText(/비밀번호/)
    .forEach((input) => expect(input).toHaveAttribute('readonly'));
  rejectRequest!();
  await screen.findByText(/변경 결과를 확인할 수 없습니다/);
  expect(close).not.toHaveBeenCalled();
  expect(screen.getByLabelText('현재 비밀번호')).not.toHaveAttribute('readonly');
  submit();
  await screen.findByText('현재 비밀번호를 확인해 주세요.');
  expect(close).not.toHaveBeenCalled();
  submit();
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  expect(change).toHaveBeenCalledWith('old-password', 'new-password');
});
