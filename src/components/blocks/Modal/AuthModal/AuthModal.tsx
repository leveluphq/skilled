import * as React from 'react';
import Modal from 'components/blocks/Modal';
import CompanyButton from './CompanyButton';
import { OauthProvider } from 'utils/constants/auth';
import { ModalProps } from '../props';

import { ModalContent } from '../styles';
import { Header, Disclaimer, Description, ButtonWrapper } from './styles';

const AuthModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal
      titleText="Authentication modal"
      onExit={onClose}
      mounted={isOpen}
      focusDialog
      verticallyCenter
    >
      <ModalContent>
        <Header>Sign Up or Log In</Header>
        <Description>The whole course is free and open source.</Description>
        <Description>Create an account to open every lesson and save your progress.</Description>
        <ButtonWrapper>
          <CompanyButton company={OauthProvider.Github}>
            GitHub
          </CompanyButton>
        </ButtonWrapper>
        <ButtonWrapper>
          <CompanyButton company={OauthProvider.Google}>
            Google
          </CompanyButton>
        </ButtonWrapper>
        {/* <ButtonWrapper>
          <CompanyButton company={OauthProvider.Facebook}>
            Facebook
          </CompanyButton>
        </ButtonWrapper> */}
        {/* <ButtonWrapper>
          <CompanyButton company={Company.Twitter}>Auth Twitter</CompanyButton>
        </ButtonWrapper> */}
        {/* <ButtonWrapper>
          <CompanyButton company={Company.Linkedin}>Auth LinkedIn</CompanyButton>
        </ButtonWrapper> */}
        <Disclaimer>We use OAuth to prevent spam and abuse</Disclaimer>
      </ModalContent>
    </Modal>
  );
};

export default AuthModal;
