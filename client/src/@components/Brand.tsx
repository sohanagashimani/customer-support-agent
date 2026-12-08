import { Store } from 'lucide-react';

import { STORE_NAME } from '../@constants/app.constants';

export const Brand = () => (
  <div className="brand">
    <span className="brand-mark">
      <Store size={19} aria-hidden="true" />
    </span>
    <strong>{STORE_NAME}</strong>
  </div>
);
