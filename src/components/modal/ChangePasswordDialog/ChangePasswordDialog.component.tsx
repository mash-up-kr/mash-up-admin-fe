import React from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import * as Styled from './ChangePasswordDialog.styled';
import { changeMyPassword } from '@/api/adminMember';
import { Input, ModalWrapper } from '@/components';
import { ToastType } from '@/components/common/Toast/Toast.component';
import useToast from '@/hooks/useToast';

interface Passwords {
  currentPassword: string;
  changePassword: string;
  confirmation: string;
}

const ChangePasswordDialog = ({ onClose }: { onClose: () => void }) => {
  const { handleAddToast } = useToast();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Passwords>();
  const handleChangePassword = handleSubmit(async ({ currentPassword, changePassword }) => {
    try {
      const { code } = await changeMyPassword(currentPassword, changePassword);
      if (code !== 'SUCCESS') {
        setError('currentPassword', { message: '현재 비밀번호를 확인해 주세요.' });
        return;
      }
    } catch (error) {
      const isWrongCurrentPassword = axios.isAxiosError(error) && error.response?.status === 400;
      setError('currentPassword', {
        message: isWrongCurrentPassword
          ? '현재 비밀번호를 확인해 주세요.'
          : '비밀번호 변경 결과를 확인할 수 없습니다. 로그인 상태와 비밀번호를 확인해 주세요.',
      });
      return;
    }
    onClose();
    handleAddToast({ type: ToastType.success, message: '비밀번호가 변경되었습니다.' });
  });

  return (
    <ModalWrapper
      heading="비밀번호 변경"
      handleCloseModal={isSubmitting ? () => undefined : onClose}
      closeButtonHidden={isSubmitting}
      footer={{
        cancelButton: isSubmitting ? undefined : { label: '취소' },
        confirmButton: { label: '변경', onClick: handleChangePassword, isLoading: isSubmitting },
      }}
    >
      <Styled.Fields onSubmit={handleChangePassword} noValidate>
        <Input
          $size="md"
          autoFocus
          id="currentPassword"
          label="현재 비밀번호"
          type="password"
          readOnly={isSubmitting}
          autoComplete="current-password"
          errorMessage={errors.currentPassword?.message}
          {...register('currentPassword', { required: '현재 비밀번호를 입력해 주세요.' })}
        />
        <Input
          $size="md"
          id="changePassword"
          label="새 비밀번호"
          type="password"
          readOnly={isSubmitting}
          autoComplete="new-password"
          errorMessage={errors.changePassword?.message}
          {...register('changePassword', {
            validate: (value) =>
              (!value.trim() && '새 비밀번호를 입력해 주세요.') ||
              (value === getValues('currentPassword') && '현재 비밀번호와 다르게 입력해 주세요.') ||
              true,
          })}
        />
        <Input
          $size="md"
          id="confirmation"
          label="새 비밀번호 확인"
          type="password"
          readOnly={isSubmitting}
          autoComplete="new-password"
          errorMessage={errors.confirmation?.message}
          {...register('confirmation', {
            required: '새 비밀번호를 다시 입력해 주세요.',
            validate: (value) =>
              value === getValues('changePassword') || '새 비밀번호가 일치하지 않습니다.',
          })}
        />
        <button type="submit" hidden disabled={isSubmitting}>
          변경
        </button>
      </Styled.Fields>
    </ModalWrapper>
  );
};

export default ChangePasswordDialog;
