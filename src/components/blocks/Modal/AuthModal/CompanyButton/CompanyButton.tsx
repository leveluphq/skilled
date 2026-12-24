import * as React from 'react';
import { useRouter } from 'next/router';
import companyStyle from 'style/company';
import { CompanyButtonProps } from './props';

import { CompanyButtonWrapper, CompanyIcon } from './styles';

const CompanyButton: React.FC<CompanyButtonProps> = ({ company, children }) => {
  const router = useRouter();
  const next = router.pathname;
  const Icon = companyStyle.icon[company];

  return (
    <CompanyButtonWrapper href={`/api/auth/${company}?next=${next}`} company={company}>
      <CompanyIcon>
        <Icon />
      </CompanyIcon>
      <div>{children}</div>
    </CompanyButtonWrapper>
  );
};

export default CompanyButton;
