import type {Dayjs} from 'dayjs';

export type Transaction = {
  id: number;
  title: string;
  amount: number;
  date: Date;
  description: string;
  toBucketName: string;
  fromBucketName: string;
  tags: Array<string>;
};


export type AddTransaction = {
  title: string;
  amount: number;
  date: Dayjs | null;
  description: string;
  fromBucketName: string;
  toBucketName: string;
  tags: Array<string>;
};

export type FormTransactiondata= {
  title: string;
  amount: number;
  date: Dayjs | null;
  description: string;
  toBucketName: string;
  fromBucketName: string;
  tags: Array<string>;
};
