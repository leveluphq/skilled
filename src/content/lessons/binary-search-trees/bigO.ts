import { Props, ComplexityFields } from 'content/blocks/BigOTable/props';
import BigO from 'content/blocks/BigO';

const bigO: Props = {
  items: [
    {
      name: ComplexityFields.Lookup,
      average: BigO.logn,
      worst: BigO.n,
    },
    {
      name: ComplexityFields.Insert,
      average: BigO.logn,
      worst: BigO.n,
    },
    {
      name: ComplexityFields.Delete,
      average: BigO.logn,
      worst: BigO.n,
    },
    {
      name: ComplexityFields.Search,
      average: BigO.logn,
      worst: BigO.n,
    },
    {
      name: ComplexityFields.Space,
      average: BigO.n,
      worst: BigO.n,
    },
  ],
};

export default bigO;
