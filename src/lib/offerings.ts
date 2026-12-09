// Where each course, partnership and pathway lives on the site (Training section).
//   courses      -> /training/micro-pds/#<anchor>
//   pathways     -> /training/curriculum-pathways/#<anchor>
//   partnerships -> /training/#<anchor>
export type OfferingKind = 'course' | 'partnership' | 'pathway';

export function offeringUrl(o: { data: { kind: OfferingKind; anchor: string } } | { kind: OfferingKind; anchor: string }) {
  const { kind, anchor } = 'data' in o ? o.data : o;
  if (kind === 'course') return `/training/micro-pds/#${anchor}`;
  if (kind === 'pathway') return `/training/curriculum-pathways/#${anchor}`;
  return `/training/#${anchor}`;
}

// Old /work-with-us/#<anchor> links -> new addresses (used by the forwarding page).
export const workWithUsForwards: Record<string, string> = {
  courses: '/training/micro-pds/',
  certificate: '/training/micro-pds/#certificate',
  partnerships: '/training/#partnerships',
  pathways: '/training/curriculum-pathways/',
  faq: '/training/#faq',
  enquire: '/enquire/',
};
