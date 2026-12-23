export type IndustryId =
  | 'manufacturing'
  | 'healthcare'
  | 'retail'
  | 'banking'
  | 'professional'
  | 'education'
  | 'logistics'
  | 'technology';

export interface Industry {
  id: IndustryId;
  name: string;
  /** Industry-specific heading. */
  heading: string;
  description: string;
  focus: string[];
}
