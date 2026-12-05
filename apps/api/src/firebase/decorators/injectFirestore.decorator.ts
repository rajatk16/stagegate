import { Inject } from '@nestjs/common';

import { FIRESTORE } from '../constants';

export const InjectFirestore = () => Inject(FIRESTORE);
